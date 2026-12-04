/**
 * 首页瀑布流（两列独立堆叠）
 * =============================================================================
 * 由 _config.fluid.yml 的 `custom_js: /js/custom.js` 引入。
 *
 * 为什么需要这段 JS：
 *   首页原本是 CSS 网格的两栏布局，同一行的两张卡片必然等高。只要一篇有配图、
 *   一篇没有，高度差就会变成一片空白（卡片下方空一块）。
 *   真正的瀑布流需要让每一列独立堆叠 —— 但原生 CSS 瀑布流
 *   （grid-template-rows: masonry）Chrome 153 都还不支持，所以在 JS 里
 *   把卡片按顺序分进两列，之后完全交给 CSS 流式排布。
 *
 * 这个做法有两个好处：
 *   1. 分栏后不再需要测量高度、也不需要监听图片加载 —— 每列是独立的
 *      纵向流，图片加载完列自己会长高，天然不会留洞；
 *   2. 按「奇数进左列、偶数进右列」分配，从左到右读仍然是时间倒序
 *      （第 1 篇在左上，第 2 篇在右上，第 3 篇在左列第二张……）。
 *
 * 窄屏（< 768px）不分栏，保持单列。
 * =============================================================================
 */
(function () {
  'use strict';

  var DESKTOP = '(min-width: 768px)';

  function init() {
    var container = document.querySelector('#board .col-12');
    if (!container) return;

    // 收集首页卡片（容器里还有隐藏的 h1 和分页器，要排除掉）
    var cards = [];
    for (var i = 0; i < container.children.length; i++) {
      var el = container.children[i];
      if (el.classList && el.classList.contains('index-card')) cards.push(el);
    }
    if (cards.length < 2) return;

    var nav = container.querySelector(':scope > nav[aria-label="navigation"]');
    var mq = window.matchMedia(DESKTOP);
    var wrap = null;

    /** 还原成单列：把卡片按原顺序放回容器 */
    function teardown() {
      if (!wrap) return;
      var frag = document.createDocumentFragment();
      for (var i = 0; i < cards.length; i++) frag.appendChild(cards[i]);
      container.insertBefore(frag, wrap);
      container.removeChild(wrap);
      wrap = null;
    }

    /** 分栏 */
    function build() {
      teardown();
      if (!mq.matches) return;

      var cols = [document.createElement('div'), document.createElement('div')];
      cols[0].className = 'index-col';
      cols[1].className = 'index-col';
      for (var i = 0; i < cards.length; i++) cols[i % 2].appendChild(cards[i]);

      wrap = document.createElement('div');
      wrap.className = 'index-masonry';
      wrap.appendChild(cols[0]);
      wrap.appendChild(cols[1]);

      // 插在分页器之前，分页器仍然独占一行
      container.insertBefore(wrap, nav || null);
    }

    build();

    var onChange = function () { build(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  // 这段 JS 由主题放在 body 末尾同步执行，此时 #board 已经存在，
  // 直接跑就能赶在首次绘制之前完成分栏，避免闪一下单列。
  if (document.querySelector('#board .col-12')) init();
  else document.addEventListener('DOMContentLoaded', init);
})();

/**
 * 图片灯箱（自写，替代主题自带的 fancybox）
 * =============================================================================
 * 为什么不用主题自带的放大（post.image_zoom / fancybox，已在
 * _config.fluid.yml 里关掉）：
 *   1. 它的选择器是 `.markdown-body :not(a) > img` —— 只处理没有被 <a> 包住的
 *      图片；而本站文章大量是「缩略图链原图」的写法：
 *          [![](modules-480x354.jpg)](modules.jpg)
 *      去掉链接后就只剩 480px 的缩略图，点开根本不是放大后的样子。
 *   2. fancybox 不会把比视口小的图放大，也不支持滚轮缩放。
 *
 * 这里的行为：
 *   · 点正文图片 → 全屏弹层；
 *   · 图片地址优先取外层 <a href>（原图），没有链接才退回 img 的 src；
 *   · 打开时按「视口 92%」等比适配 —— 小图放大、大图缩小，
 *     和图片本身的分辨率无关，只看窗口多大；
 *   · 滚轮缩放（以光标位置为锚点，范围 0.2×～8×），按住拖动平移；
 *   · 点空白处 / 右上角 × / Esc 关闭；← → 切换同一篇文章的上一张/下一张。
 * =============================================================================
 */
(function lightbox() {
  'use strict';

  var FIT = 0.92;        // 适配后最多占视口的比例
  var Z_MIN = 0.2;       // 缩放倍数（相对「刚好放下」= 1×）
  var Z_MAX = 8;
  var Z_STEP = 1.15;     // 滚轮一格的缩放系数
  var IMAGE_URL = /\.(?:png|jpe?g|gif|webp|avif|bmp|svg)(?:[?#].*)?$/i;

  var root = document.querySelector('.markdown-body');
  if (!root) return;

  var box = null;
  var el = null;
  var cap = null;
  var items = [];
  var idx = 0;
  var natW = 0;
  var natH = 0;
  var fit = 1;
  var zoom = 1;
  var tx = 0;
  var ty = 0;
  var drag = null;
  var moved = false;

  function isImageUrl(url) {
    return !!url && IMAGE_URL.test(url);
  }

  /** 一张图「应该显示的那一张」：外层 <a> 指向图片时用原图，否则用 src */
  function urlOf(img) {
    var a = img.parentElement && img.parentElement.tagName === 'A' ? img.parentElement : null;
    var href = a ? (a.getAttribute('href') || '') : '';
    if (isImageUrl(href)) return href;
    return img.getAttribute('data-src') || img.getAttribute('src') || '';
  }

  function collect() {
    return Array.prototype.slice.call(root.querySelectorAll('img'));
  }

  function computeFit() {
    fit = Math.min(
      (window.innerWidth * FIT) / natW,
      (window.innerHeight * FIT) / natH
    );
  }

  function layout() {
    if (!el) return;
    el.style.width = natW + 'px';
    el.style.height = natH + 'px';
    el.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + (fit * zoom) + ')';
  }

  function show(i) {
    if (!items.length) return;
    idx = ((i % items.length) + items.length) % items.length;

    var source = items[idx];
    var url = urlOf(source);
    if (!url) return;

    zoom = 1;
    tx = 0;
    ty = 0;

    var alt = source.getAttribute('alt') || '';
    el.alt = alt;
    cap.textContent = alt;
    cap.style.display = alt ? '' : 'none';

    // SVG 之类没有内在尺寸的图，用它在正文里的显示比例兜底
    var rect = source.getBoundingClientRect();

    el.classList.remove('lb-img--ready');
    el.onerror = function () { el.classList.add('lb-img--ready'); };
    el.onload = function () {
      natW = el.naturalWidth || 0;
      natH = el.naturalHeight || 0;
      if (!natW || !natH) {
        natW = rect.width || 1200;
        natH = rect.height || 800;
      }
      computeFit();
      layout();
      el.classList.add('lb-img--ready');
    };

    el.src = url;
    if (el.complete) el.onload();   // 命中缓存时 load 事件不一定再触发
  }

  function open(target) {
    if (!box) build();
    var list = collect();
    var i = list.indexOf(target);
    if (i < 0) return;

    items = list;
    show(i);

    box.hidden = false;
    document.body.classList.add('lb-open');
    // 锁滚动条会少掉 15px 宽度，补一下避免页面横跳
    var sw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = sw > 0 ? sw + 'px' : '';
  }

  function close() {
    if (!box || box.hidden) return;
    box.hidden = true;
    document.body.classList.remove('lb-open');
    document.body.style.paddingRight = '';
    el.removeAttribute('src');
    el.style.width = '';
    el.style.height = '';
    el.style.transform = '';
  }

  function build() {
    box = document.createElement('div');
    box.className = 'lb';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML =
      '<img class="lb-img" alt="" draggable="false">' +
      '<button class="lb-close" type="button" aria-label="关闭">×</button>' +
      '<div class="lb-foot"><span class="lb-cap"></span>' +
      '<span class="lb-tip">滚轮缩放 · 拖动平移 · 点空白处或 Esc 关闭</span></div>';
    document.body.appendChild(box);

    el = box.querySelector('.lb-img');
    cap = box.querySelector('.lb-cap');

    box.querySelector('.lb-close').addEventListener('click', function (e) {
      e.stopPropagation();
      close();
    });

    // —— 拖动平移 + 点空白关闭 ——
    box.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || (e.target.closest && e.target.closest('.lb-close'))) return;
      drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty };
      moved = false;
      e.preventDefault();
    });
    window.addEventListener('mousemove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      tx = drag.tx + dx;
      ty = drag.ty + dy;
      layout();
    });
    window.addEventListener('mouseup', function () { drag = null; });
    box.addEventListener('click', function (e) {
      if (moved) { moved = false; return; }   // 拖完松手不算「点空白」
      if (e.target === box) close();
    });
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // —— 滚轮缩放（以光标为锚点）——
    box.addEventListener('wheel', function (e) {
      if (box.hidden) return;
      e.preventDefault();
      var next = Math.min(Z_MAX, Math.max(Z_MIN, zoom * (e.deltaY < 0 ? Z_STEP : 1 / Z_STEP)));
      if (next === zoom) return;
      var real = next / zoom;
      var r = el.getBoundingClientRect();
      var ox = e.clientX - (r.left + r.width / 2);
      var oy = e.clientY - (r.top + r.height / 2);
      tx += ox * (1 - real);
      ty += oy * (1 - real);
      zoom = next;
      layout();
    }, { passive: false });

    // —— 键盘 ——
    document.addEventListener('keydown', function (e) {
      if (!box || box.hidden) return;
      if (e.key === 'Escape') { close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
    });

    // —— 窗口变化重新适配 ——
    window.addEventListener('resize', function () {
      if (!box || box.hidden) return;
      computeFit();
      zoom = 1;
      tx = 0;
      ty = 0;
      layout();
    });
  }

  // 点击委托：正文里的图片一律交给灯箱，阻止外层链接跳走
  document.addEventListener('click', function (e) {
    var img = e.target.closest ? e.target.closest('.markdown-body img') : null;
    if (!img || !root.contains(img)) return;

    var a = img.parentElement && img.parentElement.tagName === 'A' ? img.parentElement : null;
    // 指向页面的正常链接（比如点缩略图进文章页）放行
    if (a && !isImageUrl(a.getAttribute('href'))) return;

    e.preventDefault();
    open(img);
  });
})();

/* global hexo */
/**
 * 「作品集」板块（/pcb/）
 * =============================================================================
 * 这个文件放在站点根目录的 scripts/ 下，Hexo 会自动当插件加载
 * （Hexo 把 <站点>/scripts/ 当作插件目录，里面的 .js 会被逐个加载）。
 *
 * 它只做一件事：生成一个独立的 /pcb/ 板块页，用卡片网格展示
 * 分类为「PCB」的文章（PCB 设计作品集，找工作给人看用）。
 *
 * 和「拆解」板块（scripts/teardown.js）的三点不同，都是刻意的：
 *   1. **不从首页剔除**。拆解文数量多、对普通读者价值低，所以移出首页；
 *      PCB 作品是门面，留在首页瀑布流里能提高曝光。想改成也剔除的话，
 *      把下面那段被注释掉的 before_generate 过滤器打开即可。
 *   2. **没有文章时也生成这个页面**，显示一句「整理中」的占位。
 *      这样即使导航栏先挂上 /pcb/，也不会出现 404。
 *   3. 卡片复用拆解页的 .td-* 样式类（见 source/css/custom.css 第 2 节），
 *      两个板块是同一套视觉，没必要为了类名好听去复制一份 CSS。
 *      代价是类名带 td- 前缀，但样式只有一处可改。
 * =============================================================================
 */

'use strict';

const PCB_CATEGORY = 'PCB';
const SECTION_PATH = 'pcb/index.html';
const SECTION_URL = '/pcb/';

// ---------------------------------------------------------------------------
// 小工具（和 teardown.js 同一套，改一边记得同步另一边）
// ---------------------------------------------------------------------------

/** Hexo 的 Query 是类数组（warehouse 的 Query 继承自 Array），统一转成真数组 */
function toArray(q) {
  if (!q) return [];
  if (typeof q.toArray === 'function') return q.toArray();
  return Array.from(q);
}

function hasCategory(post, name) {
  return toArray(post.categories).some((c) => c && c.name === name);
}

const isPcb = (post) => hasCategory(post, PCB_CATEGORY);

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 取 url_for 助手；拿不到就退回按 root 手拼，保证路径和主题一致 */
function makeUrlFor() {
  const helper = hexo.extend.helper.get('url_for');
  if (typeof helper === 'function') return (p) => helper.call(hexo, p);
  const root = String(hexo.config.root || '/').replace(/\/?$/, '/');
  return (p) => root + String(p || '').replace(/^\/+/, '');
}

/**
 * 取 Hexo 核心的 date 助手来格式化日期。
 * 不要用 post.date.format()：post.date 是 UTC 的 moment，直接 format 会得到 UTC 日期，
 * 北京时间凌晨发布的文章会显示成前一天。核心的 date 助手会按 config.timezone 转换。
 */
function makeDateFormatter() {
  const helper = hexo.extend.helper.get('date');
  const format = hexo.config.date_format || 'YYYY-MM-DD';
  if (typeof helper !== 'function') return (d) => d.format(format);
  const ctx = { config: hexo.config, page: {} };
  return (d) => helper.call(ctx, d, format);
}

function plainText(html, limit) {
  const text = String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > limit ? text.slice(0, limit) + '…' : text;
}

// ---------------------------------------------------------------------------
// 可选：把 PCB 文章也从首页剔除（默认关闭，理由见文件头）
// ---------------------------------------------------------------------------
// hexo.extend.filter.register('before_generate', function () {
//   const posts = this.locals.get('index_posts');
//   if (!posts) return;
//   this.locals.set('index_posts', posts.filter((post) => !isPcb(post)));
// }, 20);

// ---------------------------------------------------------------------------
// 生成 /pcb/ 板块页
// ---------------------------------------------------------------------------
hexo.extend.generator.register('pcb', function (locals) {
  const urlFor = makeUrlFor();
  const fmtDate = makeDateFormatter();

  const posts = toArray(locals.posts)
    .filter(isPcb)
    .sort((a, b) => b.date - a.date);

  const cards = posts.map((post) => {
    const href = urlFor(post.path);
    const cover = post.index_img ? urlFor(post.index_img) : null;
    const desc = plainText(post.description || post.excerpt || '', 110);
    const date = fmtDate(post.date);
    const cats = toArray(post.categories).map((c) => c.name);
    const tags = toArray(post.tags).map((t) => t.name);
    const metaLabel = cats.length ? cats.join(' / ') : tags.slice(0, 2).join(' / ');

    const coverHtml = cover
      ? `<div class="td-cover"><img src="${escapeHtml(cover)}" alt="${escapeHtml(post.title)}" loading="lazy"></div>`
      : '<div class="td-cover td-cover--none">没有配图</div>';

    return [
      `<a class="td-card" href="${escapeHtml(href)}">`,
      coverHtml,
      '<div class="td-body">',
      `<h3 class="td-title">${escapeHtml(post.title)}</h3>`,
      desc ? `<p class="td-desc">${escapeHtml(desc)}</p>` : '',
      '<div class="td-meta">',
      `<span><i class="iconfont icon-date"></i>${escapeHtml(date)}</span>`,
      metaLabel ? `<span><i class="iconfont icon-category"></i>${escapeHtml(metaLabel)}</span>` : '',
      '</div>',
      '</div>',
      '</a>',
    ].join('');
  }).join('');

  const intro = posts.length
    ? `<p class="td-intro">本科（计算机）期间做的板子：课程作业、兴趣，也有接的外包。`
      + `每块附 Gerber 渲染图、关键器件和复盘；早期项目没那么完善，就当过程记录。`
      + `共 ${posts.length} 块。</p>`
    : '<p class="td-intro">PCB 设计作品整理中，第一块板正在路上。</p>';

  return {
    path: SECTION_PATH,
    layout: 'page',
    data: {
      title: '作品集',
      content: intro + (cards ? `<div class="td-grid">${cards}</div>` : ''),
      comments: false,
      // 给 Fluid 的 page 模板用；不设 subtitle 时横幅会显示 title
      __pcb: true,
      // 关键：生成器造的页面默认没有 __page 标记，Fluid 的 comments.ejs 会
      // 因为「既不是 post 也不是 page」而**强行注入评论区**，把 comments: false 架空。
      // 标上 __page 后 is_page() 为真，comments: false 才真正生效。
      __page: true,
    },
  };
});

// 让板块页的导航链接有个记录点，方便排查
hexo.log.debug('[pcb] 板块地址 %s', SECTION_URL);

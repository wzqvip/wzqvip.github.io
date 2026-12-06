/* global hexo */
/**
 * 「硬件杂谈」板块（/hardware/）
 * =============================================================================
 * 收录**两个分类**的文章：
 *   · `Hardware`：装机、平台折腾（本文档的主要用途）
 *   · `PCB`：本科期间做的板子（原 /pcb/ 作品集板块，2026-12-04 合并进来）
 *
 * 合并原因：读者角度看，「我装过哪些机器」和「我画过哪些板子」是同一类内容，
 * 放在两张并列的板块页反而分散；合成一个「硬件杂谈」页面，按时间倒序排下来
 * 正好是一部硬件折腾编年史。原 /pcb/ 的导航入口与 scripts/pcb.js 已移除。
 *
 * 和另外两个板块页的一致性 / 差异：
 *   · 卡片样式复用 .td-*（见 source/css/custom.css 第 2 节），板块页同一套视觉
 *   · **不从首页剔除**：这些是博客的正常内容，读者该在首页看到
 *   · **没有文章时也生成页面**，显示占位，避免导航栏出现 404
 *
 * ⚠️ 生成器造的页面默认没有 __page 标记，Fluid 的 comments.ejs 会因为
 *   「既不是 post 也不是 page」而强行注入评论区，把 comments: false 架空。
 *   所以下面数据里必须显式带 __page: true。
 * =============================================================================
 */

'use strict';

// 收录哪些分类（顺序不影响排序，排序统一按日期倒序）
const SECTION_CATEGORIES = ['Hardware', 'PCB'];
const SECTION_PATH = 'hardware/index.html';
const SECTION_URL = '/hardware/';

// ---------------------------------------------------------------------------
// 小工具（与 teardown.js 同一套，改一边记得同步）
// ---------------------------------------------------------------------------

function toArray(q) {
  if (!q) return [];
  if (typeof q.toArray === 'function') return q.toArray();
  return Array.from(q);
}

function hasCategory(post, name) {
  return toArray(post.categories).some((c) => c && c.name === name);
}

const inSection = (post) => SECTION_CATEGORIES.some((name) => hasCategory(post, name));

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeUrlFor() {
  const helper = hexo.extend.helper.get('url_for');
  if (typeof helper === 'function') return (p) => helper.call(hexo, p);
  const root = String(hexo.config.root || '/').replace(/\/?$/, '/');
  return (p) => root + String(p || '').replace(/^\/+/, '');
}

/** 用 Hexo 核心的 date 助手格式化，避免 UTC 导致北京时间凌晨的日期差一天 */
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
// 生成 /hardware/
// ---------------------------------------------------------------------------
hexo.extend.generator.register('hardware', function (locals) {
  const urlFor = makeUrlFor();
  const fmtDate = makeDateFormatter();

  const posts = toArray(locals.posts)
    .filter(inSection)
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
    ? `<p class="td-intro">硬件杂谈：从自己装过的电脑主机，`
      + `以及本科（计算机）期间画的 PCB 板子。每篇都写清配置、成本和踩过的坑，`
      + `共 ${posts.length} 篇。 (注： 2026前大量文章内容使用AI撰写与完善，照片均为实物，`
      + `部分描述存在偏差，仅供参考。)</p>`
    : '<p class="td-intro">硬件内容整理中。</p>';

  return {
    path: SECTION_PATH,
    layout: 'page',
    data: {
      title: '硬件杂谈',
      content: intro + (cards ? `<div class="td-grid">${cards}</div>` : ''),
      comments: false,
      __hardware: true,   // 保留旧标记，模板里若有引用不至于坏
      // 见文件头：不加这个，评论区会被强行注入
      __page: true,
    },
  };
});

hexo.log.debug('[hardware] 板块地址 %s', SECTION_URL);

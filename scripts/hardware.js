/* global hexo */
/**
 * 「硬件」板块（/hardware/）
 * =============================================================================
 * 只要分类是「Hardware」的文章，就会出现在这个板块页的卡片网格里。
 * 用来放装机、硬件折腾这类内容（拆解类另有 /teardown/，脚本是 scripts/teardown.js）。
 *
 * 和另外两个板块页的一致性 / 差异：
 *   · 卡片样式复用 .td-*（见 source/css/custom.css 第 2 节），三个板块同一套视觉
 *   · **不从首页剔除**（和 /pcb/ 一样）：装机文是博客的正常内容，读者该在首页看到
 *   · **没有文章时也生成页面**，显示占位，避免导航栏出现 404
 *
 * ⚠️ 生成器造的页面默认没有 __page 标记，Fluid 的 comments.ejs 会因为
 *   「既不是 post 也不是 page」而强行注入评论区，把 comments: false 架空。
 *   所以下面数据里必须显式带 __page: true。
 * =============================================================================
 */

'use strict';

const HARDWARE_CATEGORY = 'Hardware';
const SECTION_PATH = 'hardware/index.html';
const SECTION_URL = '/hardware/';

// ---------------------------------------------------------------------------
// 小工具（与 teardown.js / pcb.js 同一套，改一边记得同步）
// ---------------------------------------------------------------------------

function toArray(q) {
  if (!q) return [];
  if (typeof q.toArray === 'function') return q.toArray();
  return Array.from(q);
}

function hasCategory(post, name) {
  return toArray(post.categories).some((c) => c && c.name === name);
}

const isHardware = (post) => hasCategory(post, HARDWARE_CATEGORY);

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
    .filter(isHardware)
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
    ? `<p class="td-intro">装机、硬件改造这类内容：配置、成本和踩过的坑都记下来。共 ${posts.length} 篇。</p>`
    : '<p class="td-intro">硬件内容整理中。</p>';

  return {
    path: SECTION_PATH,
    layout: 'page',
    data: {
      title: '硬件',
      content: intro + (cards ? `<div class="td-grid">${cards}</div>` : ''),
      comments: false,
      __hardware: true,
      // 见文件头：不加这个，评论区会被强行注入
      __page: true,
    },
  };
});

hexo.log.debug('[hardware] 板块地址 %s', SECTION_URL);

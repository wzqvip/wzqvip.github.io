#!/usr/bin/env node
/**
 * 外部仓库 README → 博客文章 同步脚本
 * =============================================================================
 * 读取根目录的 external-posts.json，把每个仓库里的 Markdown 拉下来，
 * 生成 source/_posts/<slug>.md，然后照常 hexo generate。
 *
 * 由 .github/workflows/deploy.yml 在构建前调用；生成的文章已 gitignore，
 * 每次构建都重新拉，所以「仓库 README 更新 → 博客重新部署」就等于同步。
 *
 * 做的转换：
 *   · 去掉正文第一个 `# 标题`（标题由 front matter 提供，避免重复）
 *   · 相对链接改成 GitHub 地址：图片 → raw.githubusercontent.com，
 *     其他文件 → github.com/<repo>/blob/<branch>/...（代码块里的不动）
 *   · 文首加一行「本文同步自 GitHub 仓库」的说明
 *   · front matter 里加 disableNunjucks: true，防止正文里的 {{ }} / {% %}
 *     被 Hexo 当成模板标签
 *   · updated 取该文件在仓库里最后一次提交的时间
 *
 * 本地预览（不联网读仓库，直接用本机的克隆）：
 *   node tools/sync-external-posts.mjs --local wzqvip/uv-k6-us-notes=../uv-k6-us-notes
 *   npx hexo server
 *
 * 拉取失败只打 warning、跳过该篇，不会让整个博客部署失败。
 * =============================================================================
 */

import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = path.join(ROOT, 'external-posts.json');
const POSTS_DIR = path.join(ROOT, 'source', '_posts');
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

// --local owner/repo=本地路径（可多次）
const localRepos = new Map();
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--local' && argv[i + 1]) {
    const [repo, dir] = argv[++i].split('=');
    localRepos.set(repo, path.resolve(ROOT, dir));
  }
}

function warn(msg) {
  // GitHub Actions 里会显示成黄色 warning
  console.log(process.env.GITHUB_ACTIONS ? `::warning::${msg}` : `WARN: ${msg}`);
}

async function gh(url, accept) {
  const headers = { 'User-Agent': 'blog-external-posts-sync', Accept: accept };
  if (TOKEN && url.startsWith('https://api.github.com/')) headers.Authorization = `Bearer ${TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  return res;
}

async function loadSource({ repo, branch, path: file }) {
  const local = localRepos.get(repo);
  if (local) {
    const text = await readFile(path.join(local, file), 'utf8');
    let updated = null;
    try {
      updated = execFileSync('git', ['-C', local, 'log', '-1', '--format=%cI', '--', file], { encoding: 'utf8' }).trim() || null;
    } catch { /* 不是 git 仓库也无所谓 */ }
    return { text, updated };
  }
  const text = await (await gh(`https://raw.githubusercontent.com/${repo}/${branch}/${file}`, 'text/plain')).text();
  let updated = null;
  try {
    const commits = await (await gh(
      `https://api.github.com/repos/${repo}/commits?sha=${branch}&path=${encodeURIComponent(file)}&per_page=1`,
      'application/vnd.github+json',
    )).json();
    updated = commits?.[0]?.commit?.committer?.date ?? null;
  } catch (e) {
    warn(`取不到 ${repo}/${file} 的最后提交时间：${e.message}`);
  }
  return { text, updated };
}

const isAbsolute = (u) => /^([a-z][a-z0-9+.-]*:|#|\/)/i.test(u);

function rewriteLinks(md, { repo, branch, path: file }) {
  const baseDir = path.posix.dirname(file);
  const resolve = (u) => path.posix.normalize(path.posix.join(baseDir, u)).replace(/^\.\//, '');
  const blob = (u) => `https://github.com/${repo}/${u.endsWith('/') ? 'tree' : 'blob'}/${branch}/${resolve(u)}${u.endsWith('/') ? '/' : ''}`;
  const raw = (u) => `https://raw.githubusercontent.com/${repo}/${branch}/${resolve(u)}`;

  let inFence = false;
  return md.split('\n').map((line) => {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; return line; }
    if (inFence) return line;
    return line
      // ![alt](src) 与 [text](href)，跳过行内代码里的
      .replace(/(`[^`]*`)|(!?)\[([^\]]*)\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g, (m, code, bang, text, url, title) => {
        if (code) return code;
        if (isAbsolute(url)) return m;
        return `${bang}[${text}](${bang ? raw(url) : blob(url)}${title})`;
      })
      // <img src="...">
      .replace(/(<img\b[^>]*\bsrc=")([^"]+)(")/gi, (m, a, url, b) => (isAbsolute(url) ? m : `${a}${raw(url)}${b}`));
  }).join('\n');
}

function stripFirstH1(md) {
  const lines = md.replace(/^﻿/, '').split('\n');
  const i = lines.findIndex((l) => l.trim() !== '');
  if (i >= 0 && /^#\s/.test(lines[i])) {
    lines.splice(i, 1);
    while (lines[i] !== undefined && lines[i].trim() === '') lines.splice(i, 1);
  }
  return lines.join('\n');
}

function yaml(obj) {
  // 值都用 JSON 写，JSON 是合法的 YAML flow 语法，免去转义烦恼
  return Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join('\n');
}

// Hexo 按 _config.yml 的 timezone 解释 front matter 里的时间，这里必须换算到同一时区，
// 否则 Actions runner（UTC）和本机（美东）生成的时间会不一样
const SITE_TZ = ((await readFile(path.join(ROOT, '_config.yml'), 'utf8')).match(/^timezone:\s*['"]?([^'"\s#]+)/m) || [])[1] || 'UTC';

function fmtDate(iso) {
  // 转成博客习惯的 "YYYY-MM-DD HH:mm:ss"（站点时区）
  return new Date(iso).toLocaleString('sv-SE', { timeZone: SITE_TZ, hour12: false });
}

const { posts } = JSON.parse(await readFile(CONFIG, 'utf8'));
let ok = 0;
for (const post of posts) {
  const label = `${post.repo}/${post.path}`;
  try {
    const { text, updated } = await loadSource(post);
    const repoUrl = `https://github.com/${post.repo}`;
    const notice = `> 本文自动同步自 GitHub 仓库 [${post.repo}](${repoUrl}) 的 \`${post.path}\`` +
      (updated ? `，最后更新于 ${fmtDate(updated).slice(0, 10)}` : '') +
      `。仓库里有完整的脚本、备份和手册。`;
    const body = rewriteLinks(stripFirstH1(text), post);
    const fm = yaml({
      ...post.front_matter,
      updated: updated ? fmtDate(updated) : undefined,
      disableNunjucks: true,
    });
    const out = `---\n${fm}\n---\n\n${notice}\n\n${body.trimEnd()}\n`;
    await writeFile(path.join(POSTS_DIR, `${post.slug}.md`), out, 'utf8');
    console.log(`synced ${label} → source/_posts/${post.slug}.md${updated ? ` (updated ${updated})` : ''}`);
    ok++;
  } catch (e) {
    warn(`同步 ${label} 失败，本次跳过：${e.message}`);
  }
}
console.log(`external posts: ${ok}/${posts.length} synced`);

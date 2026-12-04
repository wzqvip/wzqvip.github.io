#!/usr/bin/env node
/**
 * 立创EDA（EasyEDA Pro / 标准版）Gerber → SVG 预览图
 * =============================================================================
 * 用法：
 *   npm i pcb-stackup                     # 只需要装这一个（一次性）
 *   node tools/pcb-render.cjs <输入> <输出目录> [--no-outline]
 *
 *   <输入> 可以是一个解压好的 Gerber 目录，也可以是立创EDA 导出的那个 .zip
 *   （脚本会调用系统 tar 解包，Windows 10+ / Linux / macOS 都自带）
 *
 * 输出：<输出目录>/top.svg 和 <输出目录>/bottom.svg
 *
 * 为什么用 SVG 而不是 PNG：Gerber 是矢量数据，SVG 放到任何倍数放大都不糊，
 * 文件还小（一块板通常 50~300 KB）。博客里点开就能看细节。
 *
 * ---------------------------------------------------------------------------
 * 踩过的坑（脚本都会自动处理，改之前先读一遍）
 * ---------------------------------------------------------------------------
 * 1. **不需要重命名**。立创EDA 导出的 `Gerber_TopLayer.GTL`、`Gerber_BoardOutlineLayer.GKO`、
 *    `Drill_PTH_Through.DRL` 这套命名 pcb-stackup 能直接识别（实测和 KiCad 命名
 *    渲染结果字节数完全相同）。注意新版是 `TopSilkscreenLayer` / `BoardOutlineLayer`，
 *    老文档里写的 `TopSilkLayer` / `BoardOutline` 是旧的。
 *
 * 2. **必须排除这几个文件**，否则会重复或污染渲染：
 *      Drill_PTH_Through_Via.DRL  嘉立创专用，和 PTH 钻孔重复
 *      Gerber_TopAssemblyLayer.GTA / BottomAssemblyLayer.GBA   装配层
 *      Gerber_MechanicalLayer.GME   机械层（工艺参数、V 割）
 *      Gerber_DocumentLayer.GDL     文档层（备注）
 *      Gerber_TopPasteMaskLayer.GTP / BottomPasteMaskLayer.GBP  钢网层
 *      Gerber_DrillDrawingLayer.GDD 钻孔图
 *
 * 3. **有的板子 GKO 里只有槽/开窗，不是真正的板边**。拿它当裁剪区会把铜箔
 *    全切掉，渲染出来近乎空白（EHS zigbee 墨水屏底板 就是这种）。
 *    所以：先带轮廓渲染一次，再只拿「铜箔+阻焊+内层」渲染一次算包围盒；
 *    如果轮廓框不住铜箔，就改用不带轮廓的结果。
 *    启发式兜不住的个别板子，用 --no-outline 手动指定。
 * =============================================================================
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

let pcbStackup;
try {
  // pcb-stackup 不在本仓库依赖里，是本地工具依赖：npm i pcb-stackup
  pcbStackup = require('pcb-stackup');
} catch (e) {
  console.error('缺少依赖，先跑: npm i pcb-stackup');
  process.exit(2);
}

// 参与渲染的层
const RENDERABLE = /\.(GTL|GBL|GTS|GBS|GTO|GBO|GKO|G1|G2|G3|G4|DRL)$/i;
// 明确排除的
const EXCLUDE = /(_Via\.DRL$|\.GTA$|\.GBA$|\.GME$|\.GDL$|\.GTP$|\.GBP$|\.GDD$)/i;

function pickLayers(files) {
  return files.filter((f) => RENDERABLE.test(f) && !EXCLUDE.test(f));
}

const bboxOf = (vb) => ({ x1: vb[0], y1: vb[1], x2: vb[0] + vb[2], y2: vb[1] + vb[3] });

function contains(outer, inner, tol = 1000) {
  // tol 单位是 µm：给 1mm 宽容度，因为走线/铺铜常常刚好压在板边
  return (
    outer.x1 - tol <= inner.x1 &&
    outer.y1 - tol <= inner.y1 &&
    outer.x2 + tol >= inner.x2 &&
    outer.y2 + tol >= inner.y2
  );
}

/** 把输入（目录或 zip）整理成一个临时目录，返回 { dir, cleanup } */
function materialize(input) {
  const stat = fs.statSync(input);
  if (stat.isDirectory()) return { dir: input, cleanup: () => {} };
  if (!/\.zip$/i.test(input)) throw new Error('输入只能是目录或 .zip');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pcb-render-'));
  try {
    execFileSync('tar', ['-xf', input, '-C', tmp], { stdio: 'ignore' });
  } catch (e) {
    // 有些环境没有 tar，退回 PowerShell 的 Expand-Archive
    execFileSync('powershell', ['-NoProfile', '-Command',
      `Expand-Archive -LiteralPath '${input.replace(/'/g, "''")}' -DestinationPath '${tmp.replace(/'/g, "''")}' -Force`],
      { stdio: 'ignore' });
  }
  return { dir: tmp, cleanup: () => fs.rmSync(tmp, { recursive: true, force: true }) };
}

async function render(inDir, outDir, opts = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const names = pickLayers(fs.readdirSync(inDir));
  if (!names.length) throw new Error('目录里没找到 Gerber 文件');
  const load = (list) => list.map((filename) => ({ filename, gerber: fs.readFileSync(path.join(inDir, filename)) }));
  const hasOutline = names.some((n) => /\.GKO$/i.test(n));

  let chosen;
  let used;
  let note;

  if (opts.noOutline || !hasOutline) {
    chosen = await pcbStackup(load(names.filter((n) => !/\.GKO$/i.test(n))));
    used = 'no-outline';
    note = opts.noOutline ? '手动指定忽略轮廓层' : '没有轮廓文件';
  } else {
    const withOutline = await pcbStackup(load(names));
    // 只拿铜箔 + 阻焊 + 内层跟轮廓比：丝印/钻孔本来就常溢出板边，
    // 算进去会让判定过于激进，把正常的板子误判掉。
    const coreNames = names.filter((n) => /\.(GTL|GBL|GTS|GBS|G[1-4])$/i.test(n));
    const core = await pcbStackup(load(coreNames));
    if (contains(bboxOf(withOutline.top.viewBox), bboxOf(core.top.viewBox))) {
      chosen = withOutline;
      used = 'with-outline';
      note = 'outline ok';
    } else {
      chosen = await pcbStackup(load(names.filter((n) => !/\.GKO$/i.test(n))));
      used = 'no-outline';
      note = '轮廓框不住铜箔，已忽略 GKO（该板的 GKO 只有槽/开窗，不是板边）';
    }
  }

  fs.writeFileSync(path.join(outDir, 'top.svg'), chosen.top.svg);
  fs.writeFileSync(path.join(outDir, 'bottom.svg'), chosen.bottom.svg);

  const vb = chosen.top.viewBox || [0, 0, 0, 0];
  return {
    width: +(vb[2] / 1000).toFixed(1),
    height: +(vb[3] / 1000).toFixed(1),
    layers: 2 + names.filter((n) => /\.G[1-4]$/i.test(n)).length,
    used,
    note,
  };
}

module.exports = { render, pickLayers };

if (require.main === module) {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const noOutline = process.argv.includes('--no-outline');
  const [input, outDir] = args;
  if (!input || !outDir) {
    console.error('用法: node tools/pcb-render.cjs <gerber目录|zip> <输出目录> [--no-outline]');
    process.exit(2);
  }
  const { dir, cleanup } = materialize(input);
  render(dir, outDir, { noOutline })
    .then((r) => {
      console.log(`${r.width} × ${r.height} mm · ${r.layers} 层 · ${r.used} · ${r.note}`);
      console.log(`已输出: ${path.join(outDir, 'top.svg')} / bottom.svg`);
    })
    .catch((e) => { console.error('渲染失败:', e.message); process.exitCode = 1; })
    .finally(cleanup);
}

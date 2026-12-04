---
title: "[PCB] Flipper Zero 的 RF 扩展板"
date: 2024-07-02 20:00:00
categories:
  - "PCB"
description: "把 CC1101、NRF24L01 和 433/868/915 三频段塞进一块 Flipper 扩展板：ALL IN ONE"
index_img: "/posts/pcb-flipper-rf-shield/on-flipper-480x340.jpg"
---

# Flipper Zero 的 RF 扩展板

Flipper Zero 自带 Sub-GHz 用的是 CC1101，但功率和频段覆盖有限，也不能收发 2.4G。这块扩展板把常用的几种射频做到一张卡上。

> 工程周期 **2024-07-02 → 2024-08-27** —— 时间取自立创EDA 工程文件内的文档时间戳（Flipper-RF-3in1、Flipper0-RF 两个工程）。

![](rf-shield-3d.png)

![](hackrf-mini-3d.png)

## Hack RF Shield — 67.4 × 25.4 mm · 2 层

![](rf-shield-top.svg)

![](rf-shield-bottom.svg)

丝印自己就把功能写清楚了：

- 大号丝印 **`FLIPPER ZERO`** 和 **`HACK RF SHIELD`**
- 芯片位标了 **`CC1101`** 和 **`NRF24L01`**
- 频段标注 **`433` / `868` / `915` / `2401`**，以及 **`2.4 / SUB`**
- 背面 slogan：**`ALL IN ONE`**

板子上还能看到几处**板载天线**的蛇形走线（左侧和右侧各一组），以及 `SW2` 这个切换开关——看起来是用来在 Sub-GHz 和 2.4G 两套射频之间切换。

## HackRF 小板 — 35.7 × 20 mm · 2 层

![](hackrf-mini-top.svg)

![](hackrf-mini-bottom.svg)

另一块更小的射频板，丝印 `HackRF` + `JLCJLCJLC`，背面是整片地铜和两排引出焊盘。**待你补充** — 这块的实际用途（是单独的信号源、还是上面那块的一部分）。

## 实物

[![](on-flipper-480x340.jpg)](on-flipper.jpg)

装在两支天线上、插进 Flipper 的样子。两个 SMA 座分别走 Sub-GHz 和 2.4G。

[![](boards-480x356.jpg)](boards.jpg)

做了三块。板子比 Flipper 本体窄，插上之后基本齐平。

## 设计要点

**待你补充** — 这里值得写：两个射频模块怎么共存、天线怎么隔离、Flipper 的 GPIO 是怎么接的、实际能收到多远。这是最能体现射频设计功底的部分。

## 复盘

**待你补充** — 打了几版、天线调过没有、有没有实测过发射功率或灵敏度。

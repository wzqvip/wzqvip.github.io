---
title: "[PCB] 原型纪念板（实验室灯控）"
date: 2026-12-03 23:18:13
categories:
  - "PCB"
description: "70mm 两层圆板：中间开窗装 LCD，板边三颗按键，LED 环形点缀，背面印上科大校徽"
index_img: "/posts/pcb-prototype-badge/lcd-458x640.jpg"
---

# 原型纪念板

给**实验室灯控**做的原型纪念板：70 mm 圆板、**两层**，中间一块矩形开窗装 LCD，板边三颗按键，外圈一圈 LED 做点缀。

[![](pcbs-480x380.jpg)](pcbs.jpg)

三块打样回来的空板。右下那块背面印着 `Designed by Tacoin`，以及嘉立创客编号 `755978R_Y123_250506`（JLC 会把客编打在丝印上）。

## 板子本体（Gerber 渲染）

![](board-top.svg)

![](board-bottom.svg)

正面中间那条**黑色矩形就是 LCD 的开窗**，`LED1`~`LED27` 沿板边排一圈；背面是大片地铜，四个角留了安装孔。

## 装配

[![](fpc-buttons-480x477.jpg)](fpc-buttons.jpg)

板边的 **FPC 连接器**（接 LCD）和三个贴片轻触开关。

[![](lcd-458x640.jpg)](lcd.jpg)

装上屏的样子。屏的 FPC 从中间的开窗绕过来接在背面的座上。

## 设计要点

**待你补充** — 圆形板 + 开窗的布线难点：环形 LED 怎么等长、LCD 的 FPC 怎么绕开、开窗对板子强度的影响。

## 复盘

**待你补充** — 这块板最终的用途（纪念品？实验室门牌？）、做了多少块、有没有留下固件。

---
title: "[PCB] 原型纪念板（实验室灯控）"
date: 2025-02-01 12:00:00
categories:
  - "PCB"
description: "70mm 两层圆板：中间开窗装 LCD，板边三颗按键，LED 环形点缀，背面印上科大校徽"
index_img: "/posts/pcb-prototype-badge/lcd-458x640.jpg"
---

# 原型纪念板

给**实验室灯控**做的原型纪念板：70 mm 圆板、**两层**，中间一块矩形开窗装 LCD，板边三颗按键，外圈一圈 LED 做点缀。

> 工程周期 **2025-02-01 → 2025-05-17** —— 时间取自立创EDA 工程文件内的文档时间戳（紫外灯控制板工程，共 10 块 PCB 文档）。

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

To be continued.。

## 复盘

To be continued.。

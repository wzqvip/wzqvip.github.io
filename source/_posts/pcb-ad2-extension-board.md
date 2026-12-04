---
title: "[PCB] Analog Discovery 2 扩展板"
date: 2024-12-31 12:00:00
categories:
  - "PCB"
description: "给 AD2 做的示波器/逻辑分析仪扩展板：BNC 输入、可跳线的分压档位、完整的逻辑通道引出"
index_img: "/posts/pcb-ad2-extension-board/jumpers-480x364.jpg"
---

# Analog Discovery 2 扩展板

给 Digilent **Analog Discovery 2**（USB 示波器 / 逻辑分析仪）做的一块扩展板：把 AD2 那排 2×15 的排针转成**可上示波器探头的 BNC**，同时把所有逻辑通道引出来。

[![](board-480x350.jpg)](board.jpg)

## 板上的东西

- **两个 BNC**（左上）：接 AD2 的两路模拟输入 `CH1+ / CH1-`、`CH2+ / CH2-`
- **一排黄色跳线**：每路模拟通道的分压/衰减档位选择
- **2×15 排针**（左侧竖排）：直接插在 AD2 上
- **逻辑通道引出**（右侧两排）：`DIO0`~`DIO15`、`TRG1/TRG2`、`WO1/WO2`、`V+/V-`、`GND`
- **一个绿色接线端子**：外接电源或参考地
- **ADS1015**：板上还有一颗外置 ADC（`ADS1015 AD0`）

## 为什么需要这块板

AD2 原装的飞线夹子做低频实验够用，但要接真实电路、或者要长时间挂在测试点上，就很不方便：没有屏蔽、探头夹不住、共地也乱。这块板把它变成**标准 BNC 接口 + 跳线选档**，可以直接上示波器探头。

[![](jumpers-480x364.jpg)](jumpers.jpg)

插满跳线的样子。丝印上标了分压档位表（`1M / 10M`、`1x / 10x / 100x` 之类）。

## 设计要点

To be continued.。

## 复盘

To be continued.。

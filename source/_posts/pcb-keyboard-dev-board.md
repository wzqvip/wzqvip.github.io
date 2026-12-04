---
title: "[PCB] 模块化可更换主控的小键盘开发板"
date: 2026-12-03 23:24:03
categories:
  - "PCB"
description: "GeekPie 键盘工程：主控做成可插拔模块，同一块底板换主控就能换方案；配套的 Universal develop board"
index_img: "/posts/pcb-keyboard-dev-board/keycaps-602x640.jpg"
---

# 模块化可更换主控的小键盘开发板

GeekPie 键盘工程的一部分。核心思路是**把主控做成可插拔模块**，同一块键盘底板换一颗主控就能换方案（nRF52 / ESP32 / STM32），不用重新打板。

[![](keycaps-602x640.jpg)](keycaps.jpg)

丝印 `KEYBOARD-DEV`、`Version V1.0`、`Author: Taco`。右侧留了主控模块的插座位，板边还有 `RESET`、`BOOT0` 之类的测试点。

## Universal develop board

[![](universal-480x312.jpg)](universal.jpg)

左边那块 `Universal develop board` 是配套的通用底板：**18 颗独立按键**（`D1`~`D17` + 一颗），每颗都有独立的 LED 和二极管，用来验证按键矩阵/扫描逻辑，也能直接当开发板用。

右边是 **GeekPie KEYBOARD-DEV** 的空板，能看到完整的按键矩阵走线和一个 `W25Q` 之类的存储位。

[![](led-array-480x360.jpg)](led-array.jpg)

18 键底板的背面：每颗按键下方一颗二极管（防鬼键）+ 独立的贴片 LED。

## 设计要点

**待你补充** — 这是最能体现工程能力的一块：主控模块的接口怎么定义的（引脚复用怎么兼容不同主控）、按键矩阵怎么扫、为什么用独立二极管而不是省线的 Charlieplexing、热插拔怎么保护。

## 复盘

**待你补充** — 做了几版、换过几种主控、实际手感/延迟如何、社群反馈。

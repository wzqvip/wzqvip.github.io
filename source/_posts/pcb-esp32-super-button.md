---
title: "[PCB] esp32-super-button（20mm 四层按键板）"
date: 2025-05-17 12:00:00
categories:
  - "PCB"
description: "20×20mm 四层小板：ESP32-C3 模组 + 一颗大按键，丝印 esp32-super-button"
index_img: "/posts/pcb-esp32-super-button/modules-480x354.jpg"
---
# esp32-super-button

一块 **20 × 20 mm 的四层板**，丝印上直接写着 `esp32-super-button`。核心是 **ESP32 模组**（板中央那片带散热焊盘的模组位），正面一颗大尺寸按键，两侧引出两排半孔/焊盘。

[![](modules-480x354.jpg)](modules.jpg)

做了三块。中间那颗是按键，左边两颗已经把模组和按键都焊上了。

![](board-top.svg)

![](board-bottom.svg)

> 工程周期 **2025-05-17 → 2025-05-18** —— 时间取自立创EDA 工程文件内的文档时间戳（esp32-c3-mini-button）。

![](board-3d.png)

## 设计要点

20mm 见方塞进 ESP32 模组 + 按键，还用了**四层**，说明中间两层是电源和地平面——这么小的板子上，回流路径比什么都重要。

## 用途

这个是做的低功耗的电路，外接纽扣电池或者动能收集供电，按下按钮后激活esp32，esp32广播或执行完任务后自动切断电路。 因为大大的按钮和小小的PCB反差很好玩。 渲染图挂了要修一下。

## 复盘

To be continued.。

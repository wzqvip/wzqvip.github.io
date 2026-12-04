---
title: "[PCB] ESP32 + ADS1298 迷你采集板（6 层）与开发套件"
date: 2024-12-31 12:00:00
categories:
  - "PCB"
description: "6 层生物电采集板：ESP32-PICO-D4 + ADS1298 前端，配套 debug 小板和四区 dev kit"
index_img: "/posts/pcb-ads1298-acquisition-board/mini-front-480x379.jpg"
---

# ESP32 + ADS1298 迷你采集板

一块 **6 层**的生物电信号采集板：主控 **ESP32-PICO-D4**，前端 **TI ADS1298**（8 通道 24 位生物电 AFE，做 ECG / EEG / EMG 那类信号），带 microSD 和 USB-C。

配套做了两样东西：一块 **debug 小板**和一块把功能拆开、全部引出排针的 **dev kit 载板**。

## 迷你采集板

[![](mini-front-480x379.jpg)](mini-front.jpg)

正面把外围压到极限：

| 位置 | 器件 |
| --- | --- |
| 中央 | **ESP32-PICO-D4**（SiP，把 Flash、晶振、匹配网络都封进去了） |
| 顶部 | **microSD 卡座** + 一枚轻触开关 |
| 底部 | **USB-C**（供电 + 串口/烧录） |
| 左右 | 若干 JST / 排线座，接传感器与电池 |
| 右下 | 一颗串口/充电相关的芯片 |

用 PICO-D4 而不是 ESP32-WROOM 是这块板的关键取舍：**省掉外部 Flash、晶振和射频匹配**，才塞得下 SD 卡座和 USB-C。

[![](mini-back-480x394.jpg)](mini-back.jpg)

> 上面那张是背面原图（分辨率低一些）。

背面是 **30 pin FPC 座**（接前端电极或传感器排线）、一颗丝印 `CP4203` 的芯片，和一个带屏蔽壳的模块。丝印上的 `755978A_Y60 / 230303` 是**嘉立创客编号 + 年月**，不是板子序列号——JLC 会把客编打在丝印上。

**6 层**：这块板子中间要有完整的地平面和电源平面，模拟前端（ADS1298 那侧）和 ESP32 的射频不能互相污染。（这部分To be continued.）

## debug 小板

[![](debug-board-480x345.jpg)](debug-board.jpg)

给迷你板做的小转接：USB-C 进来，一对飞线直接补到板上的测试点。用来在不插整机的情况下单独供电、抓串口。

## dev kit 载板

[![](devkit-top-480x352.jpg)](devkit-top.jpg)

把迷你板上的东西按功能拆到一块大板上，丝印直接分区：

```
ADS       ← ADS1298 模拟前端区
ESP       ← 主控区
E-INK     ← 墨水屏接口
IMU       ← 惯性传感器（P17 引出 SDA/SCL/GND/1V8/3V3）
```

左侧两大排插针把 ADS 的通道全引出来，中间 `J05/J06` 是 SPI 总线，右侧 `P25/P28` 一堆跳线可以切换供电和信号路由，右上还有一个 **E-INK** 排座。底部有 `BAT+/BAT-` 电池座和 USB-C。

[![](devkit-bottom-480x338.jpg)](devkit-bottom.jpg)

背面全是过孔，`SN: 755978A...` 同样是嘉立创客编。

## 为什么做 dev kit

To be continued.。

## 实测

To be continued.。

## 复盘

To be continued.。

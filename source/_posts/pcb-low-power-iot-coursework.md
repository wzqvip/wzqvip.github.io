---
title: "[PCB] 低功耗物联网课程作业：能量收集链路的一组实验板"
date: 2025-04-16 12:00:00
categories:
  - "PCB"
description: "从整流、MPPT、稳压、储能到负载，把能量收集的每一环都做成一块可插拔的实验板"
index_img: "/posts/pcb-low-power-iot-coursework/boards-480x360.jpg"
---

# 低功耗物联网课程作业

课程作业没有做成一块板，而是把**能量收集的整条链路**拆成一组可插拔的实验板：每一环一块板，全部用 2.54 排针串起来，想测哪一环就把哪块插上。

[![](boards-480x360.jpg)](boards.jpg)

一堆打样回来的板子。红色是 `SESE`（整流），橙色是 MPPT，黑色是各种负载设备，绿色是稳压/缓存释放。

## 板组结构

立创工程里的文档名就是这套编号：

| 环节 | 板子 | 作用 |
| --- | --- | --- |
| 01 | `Taco-01-全桥` / `Taco-01-SECE` | 能量收集的整流前端（全桥 / 同步电荷提取） |
| 02 | `Taco-02-MPPT最大功率追踪` | 最大功率点跟踪，两版 |
| 03 | `Taco-03-缓存释放&稳压` | 中间储能与稳压，两版 |
| 04 | `Taco-04-储能电容` | 贴片 / 直插两种储能方案 |
| 05 | `Taco-05-负载设备` | 52832 / esp32 / LT5805A 三种负载 |

## 02 · MPPT 最大功率追踪

两块板，都是 2 层、板边一排大焊盘用来直接焊线。

**v1** — 丝印主要是器件编号（`R9`~`R13`、`C7`、`D2`），中心一颗带散热焊盘的主控 IC。

> 工程周期 **2025-04-16 → 2025-07-04** —— 时间取自立创EDA 工程文件内的文档时间戳（低功耗物联网-课程作业，共 22 块 PCB 文档）。

![](mppt-v1-3d.png)

![](mppt-v1-top.svg)

**v2** — 丝印直接标了 `MPPT` 和 `Designed by Tacoin`，器件重新编号并加了测试点，布局重排过，功率路径更集中。

![](mppt-v2-3d.png)

![](mppt-v2-top.svg)

[![](front-480x640.jpg)](front.jpg) [![](back-480x640.jpg)](back.jpg)

v2 的实物：正面两颗 `R100` 采样电阻，背面是 `100` 标号的功率电感。

## 03 · 缓存释放与稳压（SESE Power）

![](sese-power-3d.png)

![](sese-power-top.svg)

四条独立电压轨，丝印把档位选择写清楚了：

```
1.8V: D1 = 0, D0 = 0
2.5V: D1 = 0, D0 = 1
3.3V: D1 = 1, D0 = 0
5.0V: D1 = 1, D0 = 1
```

用 `D1`/`D0` 两个选择位切换输出，旁边是 `R1~R4` 分压反馈、`L2` 电感、`U2` 和 `LED1` 指示灯。

> **待你确认** — `SESE` 是丝印原文，还是 `SECE`（同步电荷提取）的写法？这两个在能量收集里是完全不同的东西。

## 05 · 负载设备

作业的最后一环：换上不同的主控，测同一个收集前端能带得动什么。

**nRF52832 负载** — 38.9 × 31.2 mm · 2 层

![](load-52832-3d.png)

![](load-52832-top.svg)

丝印把引脚功能全标了：`VCC / VI / VSTO / VAC1 / PO.25 / PO.26 / DISC / DATA / nRF52832 / BT / VRECT / VAC2 / SCK / CTS`，右侧还有 `UART` 和 `SWD`。

**LT5805A 负载** — 56.3 × 32.4 mm · 2 层

![](iot-device-3d.png)

![](iot-device-top.svg)

丝印 `IoT device / LT5805A`，左侧引出 `VCC / VSTO / VAC1 / IO0~IO15 / GND`，右侧是 `VO / VRECT / VAC2 / SCK / CTS / DISC / DATA`。板子中下部留了一整块大面积净空区。

## 这套结构的用意

To be continued.。

## 实测

To be continued.。

## 复盘

To be continued.。

---
title: "[PCB] EHS 实验室气瓶管理系统"
date: 2022-02-05 18:00:00
categories:
  - "PCB"
description: "上科大 EHS 气瓶管理：Zigbee 组网 + 低功耗墨水屏的两板方案，底板 71×38mm、终端主板 91×46mm"
index_img: "/posts/pcb-ehs-gas-cylinder-manager/terminal-photo-480x360.jpg"
---

# EHS 实验室气瓶管理系统

上海科技大学 EHS 的气瓶管理系统，用 **Zigbee 组网 + 低功耗墨水屏** 做分布式监测：每个气瓶节点上报状态，汇总屏和终端负责显示和管理。

代码在 <https://github.com/wzqvip/EHS-Lab-Manage>（无盈利、非商用）。

> 工程周期 **2022-02-05 → 2024-10-15** —— 时间取自GitHub 仓库 wzqvip/EHS-Lab-Manage 的 53 个 commit。

![](baseboard-3d.png)

![](terminal-3d.png)

## 两块板

**墨水屏底板（v1.1-dual）** — 72.4 × 49.8 mm · 2 层

![](baseboard-top.svg)

负责驱动墨水屏：顶部引出 `Busy / Rst / D/C / CS / SCLK / SDI / GND / 3V3` 一组完整 SPI 屏接口，U4 是屏连接器。底面能看到两块圆形显示区，所以叫 dual。

![](baseboard-bottom.svg)

**终端主板（v2.2）** — 90.9 × 45.7 mm · 2 层

![](terminal-top.svg)

丝印 `EHS Lab Manager H V2.2`。板上的关键器件：

| 器件 | 作用 |
| --- | --- |
| **E18-MS1PCU** | Zigbee 模块（Ebyte，实物照片上的型号） |
| **CH340C** | USB 转串口，调试与烧录 |
| **Arduino Nano 座** | 主控直接插成品核心板，不焊接 |
| 排针 | 引到屏幕底板 |

主控用成品核心板、射频用模块，是为了让整板**全部能手焊完成**：没有 BGA、没有 0402，出问题换模块就行。

## 为什么这么设计

**待你补充** — 当时的设计取舍：为什么选 Zigbee 而不是 WiFi、功耗预算、一个网关带多少节点、现场怎么装。这段是招聘方最想看的。

## 实物

[![](terminal-photo-480x360.jpg)](terminal-photo.jpg)

终端主板装好之后：中间那块蓝色的是插上去的 Arduino Nano 核心板，右侧是 Ebyte `E18-MS1PCU` Zigbee 模块，左边是 CH340C 的 USB-C。板子用尼龙柱架起来，底下还留着屏幕接口。

测试记录 **待你补充**。

## 复盘

**待你补充** — 迭代过几版、踩过什么坑、如果重做会改什么。

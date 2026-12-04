---
title: "[PCB] T-Mesh：紧凑型自组网节点"
date: 2026-12-03 23:21:41
categories:
  - "PCB"
description: "SimpleMesh —— 全 0603、整板 7 个贴片元件、拿把烙铁就能盲焊的远程低功耗 Mesh 节点"
index_img: "/posts/pcb-t-mesh/esp32s3-top.svg"
---

# T-Mesh / SimpleMesh

一款主打**体积紧凑、极致易手焊、外设扩展丰富**的远距离低功耗 Mesh 自组网节点。硬件设计上参考并致敬了经典的开源项目 **washtastic**。

## 设计主旨

**全板 0603 及以上封装。** 电阻、电容、电感一律不用 0402 以下，拒绝反人类的细间距贴片。

**元件种类与数量极限双减。** 整板只有 2 颗贴片电阻、4 颗贴片电容、1 颗贴片电感（不用 GPS 的话还能再减半）。散件采购成本低，焊接时"找料对料"也不会拿错。

**零基础手焊。** 主控兼容现成的 nRF52840 SuperMini 核心板，DCDC 电源用成品邮票孔小板（TPS63802-mini），一把普通烙铁 20 分钟能装完通电。

**机械设计。** 板边 R5 圆角，适配通用便携防水外壳，可以当太阳能节点或移动节点用。

**扩展性。** 背面丝印划出独立的 GPS 区域（ATGM336H-5N31 模组，不需要定位就不焊）；引出两路 I2C，外接温湿度、气压等传感器就能变成户外气象站；保留独立物理按键，没有手机也能唤醒和切换功能。

## 我手上的两版板子

**IoT Device（nRF52832 早期版）** — 38.9 × 31.2 mm · 2 层

![](nrf52832-top.svg)

![](nrf52832-bottom.svg)

丝印直接把引脚功能标全了：`VCC / VI / VSTO / VAC1 / PO.25 / PO.26 / DISC / DATA / nRF52832 / BT / VRECT / VAC2 / SCK / CTS / P1.00 / P1.01 / P1.02 / PO.02 / PO.04 / PO.06 / PO.08 / PO.10 / SWD`，右侧还有 `UART`。

**T-Meshatics（ESP32-S3 版）** — 60 × 80 mm · 4 层

![](esp32s3-top.svg)

![](esp32s3-bottom.svg)

更大的四层版本：核心换成 **ESP32-S3-WROOM**，加了 **GPS** 模块位、**OLED** 接口、**PCF8563** RTC，背面丝印 `T-Meshatics / Designed by Tacoin`，以及 `HW-689  RTC`、`T-Mesh 12V`。

丝印上还标了供电入口（`7-20V` 输入、`Po -> DC` 转换、`12+`），以及 `CAUTION HOT` 的发热提示。

## 为什么从 nRF52 换到 ESP32-S3

**待你补充** — 是功耗、射频、还是生态的原因？两版的实测续航/距离差多少？

## 复盘

**待你补充** — 这版验证了什么、还有什么没做完。

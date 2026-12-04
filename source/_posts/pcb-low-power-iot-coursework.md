---
title: "[PCB] 低功耗物联网课程作业：电源测试板与 IoT 节点"
date: 2026-12-03 23:20:25
categories:
  - "PCB"
description: "课程作业里的两块板：多路电源测试板（1.8/2.5/3.3/5.0V）和带 LT5805A 的 IoT 节点板"
index_img: "/posts/pcb-low-power-iot-coursework/iot-device-top.svg"
---

# 低功耗物联网课程作业

课程作业阶段做的两块板子，一块用来验证电源，一块是真正的节点板。

## SESE Power — 多路电源测试板

25.9 × 23.4 mm · 2 层

![](sese-power-top.svg)

![](sese-power-bottom.svg)

四条独立的电压轨，丝印把每一条都标了出来：

```
1.8V: D1 = 0, D0 = 0
2.5V: D1 = 0, D0 = 1
3.3V: D1 = 1, D0 = 0
5.0V: D1 = 1, D0 = 1
```

也就是用 `D1/D0` 两个选择位切换输出档位，旁边是 `R1~R4` 分压/反馈电阻、`C3~C6`、`L2` 电感、`U2` 和 `LED1/`R5 指示灯。丝印 `SESE Power / Designed by Tacoin`。

**待你补充** — 这颗 U2 是什么（DC-DC？），为什么用拨码方式而不是跳线。

## IoT Device（LT5805A）

56.3 × 32.4 mm · 2 层

![](iot-device-top.svg)

![](iot-device-bottom.svg)

节点板，丝印 `IoT device / LT5805A / VDD × GND × SCK × SWD  Designed by Taco`。

左侧把主控的引脚全标出来了：`VCC / VSTO / VAC1 / IO0~IO15 / GND`，右侧是 `VO / VRECT / VAC2 / SCK / CTS / DISC / DATA`。板子中下部留了一整块大面积空区（**待你补充** — 是屏幕窗口、电池位还是天线净空区）。

## 复盘

**待你补充** — 课程作业的评分点、实测功耗、以及这块板子现在还在不在用。

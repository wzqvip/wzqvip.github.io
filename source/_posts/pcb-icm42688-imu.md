---
title: "[PCB] ICM42688 IMU 开发板"
date: 2026-12-03 23:23:23
categories:
  - "PCB"
description: "把 TDK InvenSense ICM42688 做成可直接插杜邦线的 IMU 小板，含 I2C/SPI 双接口与中断输出"
index_img: "/posts/pcb-icm42688-imu/single-480x360.jpg"
---

# ICM42688 IMU 开发板

把 **TDK InvenSense ICM42688**（六轴 IMU）做成可以直接插杜邦线用的小板。丝印 `ICM42688 dev V1.0`。

[![](single-480x360.jpg)](single.jpg)

## 引脚

板子把 IMU 的完整接口都引出来了：

| | |
| --- | --- |
| 电源 | `VCC` `GND` |
| I2C | `SCL` `SDA` |
| SPI | `SCL` `SDA` `NCS` `ADO` |
| 中断 | `INT` `FSYNC` |
| 其它 | `ACL` `AD0`、底部 `ACS` |

丝印上还专门写了切换说明：

```
Configured IC as default:
Break SCL/SDA to enable SPI.
Break I2C to use SPI.
Connect FSYNC to GND if not using VCC as ref
```

也就是说：**默认是 I2C 接法，要改 SPI 就得割断对应的连接**（板上有跳线焊盘 `LIC`、`C5`、`R5` 等）。这是个很实际的取舍——用割线换来小板子和低成本，比放一排跳线帽省空间。

板子上还有一颗 `RT9163` LDO 和 `D0`/`D1` 之类的保护/滤波。

## 打了一批

[![](batch-480x345.jpg)](batch.jpg)

紫色的阻焊（嘉立创的紫色），一次打了 5 块。

## 用途

**待你补充** — 这块板是给什么项目用的？（姿态采集、机器人关节，还是单纯当个标准 IMU 模块）

## 复盘

**待你补充** — ICM42688 和 ICM20602/MPU6050 比有什么取舍、SPI 下能跑多高的 ODR、有没有实测噪声。

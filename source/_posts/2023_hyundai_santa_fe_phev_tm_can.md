# 2023 Hyundai Santa Fe PHEV (TM) 全车 CAN 总线与挂载设备清单

本文档基于 **2023 Hyundai Santa Fe Plug-in Hybrid (PHEV 4 TM)** 电路图（`SD200` 数据链路详图及各子系统电路图）整理。

整车 CAN 网络以 **ICU 接线盒内的 IPS 控制模块（IPS Control Module）** 为核心网关，共包含 **11 条 CAN 总线**（其中 8 条见于 `SD200` 主干详图，3 条为各子系统间的私有/局部 `L-CAN` 或 `LOCAL-CAN`）。

---

## 一、全车 CAN 总线总览

| 总线名称 | 域 / 用途 | 终端电阻节点 | 主要线色（H / L） | 对应图纸 |
| :--- | :--- | :--- | :--- | :--- |
| **C-CAN** | 底盘与 ADAS 域 | ICU (`ICU-F` 29/30)、仪表盘 (`M08` 32/33) | 车内：`0.3W / 0.3Br`<br>机舱：`0.3O / 0.3G` | `SD200-1/2/11/12` |
| **P-CAN** | 动力与混动核心域 | ICU (`ICU-F` 22/23)、ECM (`C100-B` 62/45) | 车内：`0.3O / 0.3L`<br>机舱：`0.3W / 0.3Gr` | `SD200-3/4/13/14` |
| **B-CAN** | 车身控制域 | ICU (`ICU-F` 32/31)、IBU (`M02-A` 12/11) | 主干：`0.3G / 0.3O` | `SD200-5/6/15` |
| **I-CAN** | 信息娱乐与紧急呼叫（子网） | ICU (`ICU-F` 19/20) | `0.3W / 0.3Gr` | `SD200-7/8/15` |
| **M-CAN** | 多媒体与显示域 | ICU (`ICU-F` 18/17) | `0.3Y / 0.3B` | `SD200-8/16` |
| **H-CAN** | 混动 / 三电私有子网 | 图纸未标出 | 机舱：`0.3Y / 0.3O`<br>BMS：`0.3Y / 0.3B`<br>旋钮：`0.3R / 0.3B` | `SD200-9/17` |
| **D-CAN** | 诊断总线（OBD-II） | ICU (`ICU-F` 28/27) | `0.3W / 0.3B` | `SD200-10/11` |
| **CCP-CAN** | 发动机标定 / 执行器私有总线 | 图纸未标出 | `0.3Y / 0.3O` | `SD200-17` |
| **L-CAN** | 盲区监测主从私有总线 | 私有直连 | `0.3R / 0.3Y` | `SD957-10` |
| **LOCAL-CAN (ADAS)** | 前雷达 ↔ 车道保持摄像头私有总线 | 私有直连 | `0.3Y/O / 0.3Br/O` | `SD956-2` |
| **LOCAL-CAN (WPC)** | 前排无线充电预留总线（未启用） | —（标注 Not Used） | `0.3Lg / 0.3B/W` | `SD945-3` |

---

## 二、各 CAN 总线挂载设备明细

### 1. C-CAN（底盘与 ADAS 域）
* **网关 / 终端电阻**：
  * **ICU Junction Block (IPS 控制模块)**：`ICU-F` — 29 (High) / 30 (Low)
  * **Instrument Cluster（仪表盘）**：`M08` — 32 (High) / 33 (Low)
* **挂载设备**：
  * **MDPS Unit（电动助力转向 - Column 管柱式）**：`M18-B` — 7 (High) / 8 (Low)，经 `JM07` (7/22)
  * **MDPS Unit（电动助力转向 - Rack 齿条式）**：`E46` — 2 (High) / 3 (Low)，经 `JE03` (7/14)
  * **Steering Angle Sensor (SAS 转向角传感器)**：`M30` — 2 (High) / 1 (Low)，经 `JM07` (9/24)
  * **IEB Unit（集成电子制动系统）**：`E30` — 8 (High) / 9 (Low)
  * **Front Radar Unit（前毫米波雷达）**：`E57` — 4 (High) / 5 (Low)
  * **Lane Departure Warning Unit (LDWS 摄像头)**：`R10` — 10 (High) / 4 (Low)
  * **Surround View Monitor Unit (SVM 环视模块，W/O RSPA)**：`M20` — 10 (High) / 24 (Low)
  * **Parking Collision Avoidance Assist Unit (ADAS_PRK_S，With RSPA)**：`M68-A` — 16 (High) / 32 (Low)
  * **Blind-Spot Collision Warning Unit LH (BCW 主模块)**：`F20` — 5 (High) / 1 (Low)
  * **License Lamp Assembly（后视摄像头 / 牌照灯总成）**：`R28` — 3 (High) / 9 (Low)
  * **SRS Control Module (ACU_A 安全气囊模块)**：`M10` — 27 (High) / 26 (Low)
  * **Head-Up Display (HUD 抬头显示)**：`M40` — 10 (High) / 11 (Low)
  * **Upper Console Switch（中控上部开关）**：`M26` — 1 (High) / 2 (Low)

---

### 2. P-CAN（动力与混动核心域）
* **网关 / 终端电阻**：
  * **ICU Junction Block (IPS 控制模块)**：`ICU-F` — 22 (High) / 23 (Low)
  * **ECM（发动机控制模块）**：`C100-B` — 62 (High) / 45 (Low)
* **挂载设备**：
  * **HPCU（混动动力控制单元）**：`C133-S` — 64/65 及 90/91 (High/Low)
  * **TCM（变速箱控制模块）**：`E101-T` — 42 (High) / 41 (Low)
  * **Battery System Assembly (BMS 电池管理系统)**：`E82` — 11 (High) / 10 (Low)
  * **SCU（换挡控制单元）**：`E75` — 5 (High) / 6 (Low)
  * **OPU（电子油泵控制单元）**：`E04` — 2 (High) / 1 (Low)
  * **IEB Unit（集成电子制动系统）**：`E30` — 4 (High) / 5 (Low)
  * **VESS Unit（低速行人提示音模块）**：`E67` — 4 (High) / 8 (Low)
  * **AWD ECU（四驱控制模块）**：`F03` — 17 (High) / 18 (Low)
  * **Fuel Pump Control Module（燃油泵控制模块）**：`F17` — 9 (High) / 5 (Low)
  * **Electronic Shift Dial (SBW 电子换挡旋钮)**：`M69` — 11 (High) / 12 (Low)
  * **OBC Unit（车载充电机）**：`F49` — 8 (High) / 16 (Low)
  * **CDM Unit（充电口控制模块）**：`F44` — 7 (High) / 8 (Low)
  * **IBU（集成车身控制单元）**：`M02-A` — 9 (High) / 8 (Low)
  * **SRS Control Module (ACU_A 安全气囊模块)**：`M10` — 36 (High) / 35 (Low)
  * **Front A/C Control Module (DATC_A 前空调控制模块)**：`M21-A` — 33 (High) / 34 (Low)

---

### 3. B-CAN（车身控制域）
* **网关 / 终端电阻**：
  * **ICU Junction Block (IPS 控制模块)**：`ICU-F` — 32 (High) / 31 (Low)
  * **IBU（集成车身控制单元）**：`M02-A` — 12 (High) / 11 (Low)
* **挂载设备**：
  * **Driver Door Area Unit (DAU 主驾门区控制单元)**：`D01` — 3 (High) / 2 (Low)
  * **Driver IMS Control Module（主驾座椅记忆控制模块）**：`S02-C` — 6 (High) / 7 (Low)
  * **Power Tailgate Unit (PTGM 电动尾门控制模块)**：`F39-A` — 3 (High) / 4 (Low)
  * **Mood Lamp Unit（氛围灯控制模块）**：`M76` — 1 (High) / 2 (Low)
  * **Front Wireless Charger（前排无线充电模块）**：`M74` — 6 (High) / 5 (Low)

---

### 4. I-CAN（信息娱乐与紧急呼叫子网）
* **网关 / 终端电阻**：
  * **ICU Junction Block (IPS 控制模块)**：`ICU-F` — 19 (High) / 20 (Low)
* **挂载设备**：
  * **Audio / A/V & Navigation Head Unit（音响/导航主机）**：`M09-C` (Audio) / `M15-C` (AVN) — 2 (High) / 9 (Low)
  * **Emergency Call (E-Call) Module（紧急呼叫模块）**：`M52` — 3 (High) / 19 (Low)

---

### 5. M-CAN（多媒体与显示域）
* **网关**：
  * **ICU Junction Block (IPS 控制模块)**：`ICU-F` — 18 (High) / 17 (Low)
* **挂载设备**：
  * **Instrument Cluster（仪表盘）**：`M08` — 30 (High) / 29 (Low)
  * **Audio / A/V & Navigation Head Unit（音响/导航主机）**：`M09-B` (Audio) / `M15-B` (AVN) — 7 (High) / 20 (Low)
  * **A/V & Navigation Keyboard（导航按键面板）**：`M97` — 8 (High) / 7 (Low)
  * **AMP（功放模块）**：`F01-MA` — 6 (High) / 7 (Low)
  * **Head-Up Display (HUD 抬头显示)**：`M40` — 8 (High) / 9 (Low)
  * **Emergency Call (E-Call) Module（紧急呼叫模块）**：`M52` — 2 (High) / 18 (Low)

---

### 6. H-CAN（混动 / 三电私有子网）
* **挂载设备**：
  * **Battery System Assembly (BMS 电池管理系统)**：`E82` — 16 (High) / 15 (Low)
  * **Electronic Shift Dial (SBW 电子换挡旋钮)**：`M69` — 4 (High) / 3 (Low)
  * **SCU（换挡控制单元）**：`E75` — 3 (High) / 4 (Low)
  * **TCM（变速箱控制模块）**：`E101-T` — 44 (High) / 43 (Low)
  * **HPCU（混动动力控制单元）**：`C133-S` — 93 (High) / 94 (Low)
  * **ECM（发动机控制模块）**：`C100-B` — 80 (High) / 81 (Low)

---

### 7. D-CAN（诊断总线）
* **网关 / 终端电阻**：
  * **ICU Junction Block (IPS 控制模块)**：`ICU-F` — 28 (High) / 27 (Low)
* **挂载设备**：
  * **Data Link Connector (OBD-II 诊断口)**：`M05` — OBD 6 (ETM 3, High) / OBD 14 (ETM 11, Low)，经 `JM01` (12/27) 连接

---

### 8. CCP-CAN（发动机标定 / 执行器私有总线）
* **挂载设备**：
  * **ECM（发动机控制模块）**：`C100-B` — 78 (High) / 79 (Low)；`C100-A` — 47 (High) / 69 (Low)
  * **CVVD Actuator（连续可变气门持续期执行器）**：`C112` — 5 (High) / 6 (Low)
  * **CAN Check Connector（CAN 检测接口）**：`E74` — 2 (High) / 5 (Low)

---

### 9. L-CAN（盲区监测主从私有总线）
* **挂载设备**：
  * **Blind-Spot Collision Warning Unit LH (Master)**：`F20` — 6 (High) / 2 (Low)
  * **Blind-Spot Collision Warning Unit RH (Slave)**：`F21` — 5 (High) / 1 (Low)

---

### 10. LOCAL-CAN（ADAS 前雷达 ↔ 车道保持摄像头）
* **挂载设备**：
  * **Front Radar Unit（前雷达）**：`E57` — 2 (High) / 3 (Low)
  * **Lane Departure Warning Unit (LDWS 摄像头)**：`R10` — 9 (High) / 3 (Low)
  * **连接路径**：经 `EE11` (31/23) → `EM11` (43/44) → `MR11` (35/34) 直连

---

### 11. LOCAL-CAN（前排无线充电预留）
* **挂载设备**：
  * **Front Wireless Charger（前排无线充电模块）**：`M74` — 9 (High) / 8 (Low)
  * **状态**：经 `MF11` (53/54) 后图纸标注为 `Not Used`（未启用）
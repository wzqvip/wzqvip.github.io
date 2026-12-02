---
title: "[TD] NVIDIA Jetson AGX Thor Developer Kit Teardown"
date: 2025-11-20 23:55:27
categories:
  - "Teardown"
tags:
  - "Teardown"
  - "NVIDIA"
  - "Jetson"
description: "Thor 开发套件：载板 + 可拆模块，核心硅脂导到金属块、金属块再压到热管——热设计不太行"
index_img: "/posts/td-nvidia-jetson-agx-thor-dev-kit-teardown/01-exploded.jpg"
---

# NVIDIA Jetson AGX Thor Developer Kit

[NVIDIA Jetson Thor](https://developer.nvidia.com/embedded/jetson-thor) — the Blackwell-generation edge AI developer kit.

[![](01-exploded-480x360.jpg)](01-exploded.jpg) Everything out of the chassis: aluminum top shell, carrier board (bottom left), the removable core module with its metal block (center), and the heat pipe / blower assembly (right).

<!-- more -->

## Board layout

The kit is a **two-board design**. The carrier board holds all the I/O, and the compute lives on a separate module that plugs into it through a single high-density mezzanine connector. That connector plus four mounting posts are the only mechanical link between the two boards — nothing is soldered down, so the module is genuinely replaceable.

[![](06-module-back-480x640.jpg)](06-module-back.jpg) Module, connector side. The blue thermal pads on the back sit against the carrier / chassis.

[![](07-carrier-socket-480x640.jpg)](07-carrier-socket.jpg) Carrier board, socket side. Silkscreen: `NVIDIA S3S556G0310 D-001-KT4MY`.

[![](03-carrier-rear-io-480x640.jpg)](03-carrier-rear-io.jpg) Carrier board, rear I/O side. The QSFP cage on the left is the high-speed link you don't get on Orin.

## The module

[![](02-module-die-480x640.jpg)](02-module-die.jpg) Module with the die exposed.

The module is not just a chip with memory on a small PCB. It carries its own power stage: a row of inductors (`477`, `2R5` markings) along the edge of the die, and a dense field of ceramic caps (`M580`, `085M`) around it. Most of the VRM stays on the module instead of the carrier, which is why the carrier under it is comparatively sparse.

Module PCB part number: `180-63938-DFAT-B03`.

## Thermal design

[![](05-die-closeup-480x431.jpg)](05-die-closeup.jpg) The die, after a few months of use.

Thermal design isn't that good.

The path is: **die → thermal grease → metal block → thermal pads → heat pipes**.

The metal block is bonded into the module (it travels with it), so the die-side interface is not meant to be serviced. After some use the grease has already dried into a crust with a pumped-out pattern — the paste is no longer filling the whole gap evenly, especially toward the die edges.

[![](04-block-grease-480x640.jpg)](04-block-grease.jpg) [![](08-heatsink-pipes-480x360.jpg)](08-heatsink-pipes.jpg) Block side and heat pipe side.

The block-to-heatpipe interface has a very thick, lumpy layer of thermal putty on it, smeared on by hand rather than die-cut — there's much more of it than the gap actually needs, and the three blobs don't sit symmetrically on the pipes.

The blower fan looks like the same one used on the RTX 40 series cards.

## Notes

- The QSFP cage is the standout port here. On Orin the fastest on-board network was 10GbE, and getting beyond that needed an add-in card; here it's a single cage on the carrier.
- A Microchip part marked `50C47 / D8GKT` sits next to the module's power stage. Not identified yet. (?)
- All the thermal pads are the soft, light-blue type, and quite a few of them are visibly compressed into the pads' edges — the stack tolerance between the module, the block and the chassis is being taken up by pad compression.
- Disassembly is friendly: the whole thing comes apart with a PH0 screwdriver, no clips, no glue, no hidden screws.

## Summary

Two boards, one mezzanine connector, and a thermal path that goes through three different interfaces before it reaches a heat pipe. The modularity is genuinely good — swap the module, keep the carrier — but the die-to-block grease and the hand-applied putty between the block and the pipes are the weak point. For a part that can pull well over a hundred watts, the cooling is not over-built in the way the RTX-class fan suggests it could be.

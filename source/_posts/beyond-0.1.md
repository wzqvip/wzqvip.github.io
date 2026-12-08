---
title: "Beyond 0.1: Training a neural network while it decodes"
date: 2026-12-08 10:00:00
categories:
  - ["Computer Science"]
tags:
  - video-compression
  - machine-learning
  - internship
description: "A zero-weight CNN trained during inflation, mixed into a context-mixing coder, took the submission from 0.103 to 0.0883. The hard part was not the model; it was making every machine produce the same bits."
---
Several days ago I wrote up [my failed attempt](https://wzqvip.github.io/posts/comma-video-compression-challenge/) at the [comma.ai video compression challenge](https://github.com/commaai/comma_video_compression_challenge). The conclusion was that my geometric idea was noise, and that the leaderboard's 0.1033 was very hard to beat. This post is the sequel: what we actually did, why it worked, and what it cost.

The result: **PR [#158](https://github.com/commaai/comma_video_compression_challenge/pull/158), archive 113,426 B, official score 0.0883** (the evaluator prints two decimals, so it shows 0.09). The official job ran in 15 min 55 s against the 30 min limit — a little faster than we had budgeted for.

<!-- more -->

A quick reminder of the metric:

```text
score = 100 · SegNet-distortion + 25 · rate + √(10 · PoseNet-distortion)
```

with `rate = archive_size / 37,545,489`. One byte is 6.66e-7 points, one wrong SegNet pixel in one frame is 5.09e-4, so **1 px/frame ≈ 764 bytes**. That exchange rate drove everything below.

## Where the bytes were

The top submission at the time, #157, spent its 136 KB like this:

| component                            |   bytes |
| ------------------------------------ | ------: |
| 600 semantic token maps (HPAC coder) | 105,372 |
| HPAC model weights                   |  11,451 |
| neural renderer                      |  12,141 |
| pose/motion carrier                  |   4,248 |
| motion compensation                  |   2,326 |
| warp + misc                          |     336 |

![archive composition](/img/figs/archive_bytes.png)

Its SegNet distortion is 23 px/frame and PoseNet is at the noise floor (8e-8). At 764 bytes per pixel, #157 is nowhere near "compressing video" — it is transmitting a very carefully maintained description of what two neural networks will think of the video.

Two things stand out. First, **88% of the score is rate**. Second, the token stream is the biggest single item, and it is coded by a *learned* entropy model — which means it stores 11.4 KB of weights just to describe probabilities.

The other submission that mattered to us was #156, `tcm_ctxmix`: a hand-written context-mixing coder (in the spirit of cmix/PAQ) that codes the same 600 token maps in **100,466 B** with **zero stored weights**. Context mixing sidesteps the weights problem by not having any: it is a fixed set of 77–96 hashed context models plus mixers and APMs, all integer, all in the code.

## The road that didn't work

My first two weeks went into the structured/vectorized route: decompose the scene into sky / hood / road / lane markings / vehicles, store geometry, render. I wrote up the whole failure in the previous post; the short version, because it explains why the rest of this project looks the way it does:

| experiment | idea                                                             | result                                           |
| ---------- | ---------------------------------------------------------------- | ------------------------------------------------ |
| E6/E7      | fitted lane lines + independent vehicle motion as coding context | −11.1% on a weak baseline                       |
| E8         | same, on #157's real token maps                                  | −1.5%                                           |
| E9         | same, on top of #157's real encoder                              | **−0.3%**, negative after parameter costs |
| E10        | rebuild frames from vector polygons                              | 2.6–11× worse than #157                        |
| E11        | block translation and raindrop hotspots                          | motion is not translation; hotspots are streaks  |
| E12        | sub-pixel rendering to make SegNet wobble on purpose             | best case still 97 px/frame wrong                |
| E13        | reorder patches inside #157's coder                              | 1.1 KB                                           |
| E14        | zero-byte post-processing to fix SegNet errors                   | all worse; PoseNet is too sensitive              |
| E17/E19    | renderer bit reduction + quantisation-aware retraining           | 1.3 KB costs PoseNet a factor of 30,000          |
| E18        | SReC-style layered coding instead of HPAC                        | 43% worse                                        |

Two numbers explain the whole phase. #157's token stream spends **95% of its bytes on 2.2% of the pixels** (the boundaries), and **73% of those are in the far field**, about half on the "road | lane-line" boundary. That is SegNet's noisy per-frame response to fine image detail; no low-dimensional geometric description can reproduce it, and at 764 bytes per wrong pixel, being geometrically *right* is expensive.

The budget said it all: the best patches I could find summed to ~2 KB, and the gap was 4.9 KB.

## The pivot: read how the rules charge you

The rules say **code is free; data is charged**. That one sentence is the reason this project exists, and I had not used it. #157's 11.4 KB of HPAC weights is data. #156's TCM is code.

So the first real move was embarrassingly simple: keep #157's renderer, carrier and 600 token maps — the parts that took weeks to get right — and code the token maps with #156's coder instead.

|                                          |      #157 |            fusion |
| ---------------------------------------- | --------: | ----------------: |
| token stream + model weights + MC params | ≈119,470 |                — |
| TCM (code, no weights)                   |        — |           100,466 |
| archive                                  |   135,976 | **116,964** |
| score                                    |    0.1033 |  **0.0907** |

The frames stay byte-identical (`0.raw` equals #157's on the same GPU), so SegNet and PoseNet are unchanged and the entire 19 KB gain is rate. That immediately put us below #156's own result and within 1 KB of the 0.1 line.

But it also showed where the remaining opportunity was: 96.5 KB of the archive is token stream, and nobody has spent a GPU on it.

## The idea: spend time, not bytes

The decoder gets a T4 for 30 minutes, and while TCM is doing its integer arithmetic on the CPU, the GPU is completely idle.

So: **train a small CNN during inflation, and mix its predictions into TCM's context model.** The weights start from a fixed seed, are never stored, and are learned from the frames as they are decoded. The model is free in bytes; we pay with GPU time we already have.

That is the whole trick, and it is only possible because of a property that has nothing to do with compression: **the encoder and the decoder must be bit-identical, on different GPUs.** The encoder runs on an RTX 5080; the decoder runs on a T4 with a different driver, a different cuDNN, and a different number of SMs. Any floating-point expression that is not exactly reproducible — `expf`, `logf`, a reduction whose order depends on the number of SMs — will desynchronise the arithmetic decoder and turn the output into noise.

So the model had to be integer-only. All of it:

- **int8 activations and weights**, with power-of-two scales. Every sum stays under 2^24, so fp32 additions are exact and independent of order.
- **int32 fixed-point master weights**, with an integer Adam (integer m/v, integer square root, integer shifts). Weights are re-quantised to int8 every step with a per-tensor power-of-two scale derived from the tensor's max, so int8 always uses its full range.
- **stochastic rounding** with a counter-based integer hash, seeded by `(seed, salt, element index)`, so the same roundings happen on every device.
- **integer log-softmax**: logits are in units of 1/128 nat, and the probability is computed as `Q8_c = round(256 · log2 p_c)` with two tables (`T[d] = round(2^20 e^(−d/128))`, `LG[i] = round(2^32·256·log2(·))`) generated once with `decimal` and verified by sha256.

One more war story from this layer: the first version of the weight-gradient reduction used cuDNN's convolution backward, and on the T4 it produced errors of 0.0286 — not integers. cuDNN was using Winograd/FFT-style algorithms; deterministic mode did not help. Weight gradients had to become an unfold plus segmented fp32 matrix multiply (1024 terms per segment, fp64 across segments), which is exact on both GPUs.

## The network, and the input that leaked

The model is deliberately small: **55,061 parameters**, a 27-channel temporal branch (t−1, t−2, the three maps TCM itself reprojects, and y/x coordinates) and a 6-channel vertical-causal branch for the current frame. Its logits feed **all 30 first-layer mixers of TCM**, not a final mixer — that was worth ~0.7 KB.

Decoding is CPU–GPU cooperative: TCM decodes one 512-pixel row at a time, and the CNN scores row *y+1* (384 round trips per frame, 104 µs each). Training lags two frames so it overlaps decoding. The schedule is 20 passes over the replay window per frame for the first 100 frames, 10 until frame 300, then 6.

The research phase was where the honest numbers came from, and it was not a straight line:

- **Upper bound first.** Mixing HPAC's probabilities with TCM's gave −6.8%, which told us the two model classes are complementary and worth ~3.5 KB. But HPAC's weights are charged, so this was only a ceiling.
- **Block-causal does not work.** Predicting 16 rows at a time saved only 615 B: inside a block you cannot see the rows above or the pixels to the left, and the bytes are on boundaries.
- **Row-causal does.** A PixelCNN-style vertical-causal network, width 48, 12 passes per frame: −3,572 B.
- **Weight the loss by TCM's own code lengths.** The decoder knows how many bits each already-decoded pixel cost, so the CNN can specialize on TCM's weaknesses. It reached the same gain with a quarter of the compute; the weighting itself is worth ~0.5 KB.
- **Rhythm beats width.** For the same total number of steps, concentrating them in the first few hundred frames saved another 0.6–0.7 KB. More compute — EMA, learning-rate decay, bigger windows, conditional heads — was a plateau, and with too many steps, rarely-visited regions drift and pollute the mixers.
- **And the leak.** The early simulation fed the network motion-compensation parameters fitted on frame *t* itself. The decoder does not have those. Fixing it to use the maps TCM computes at the start of each frame (which differ on 27% of pixels) invalidated about 0.6 KB of earlier gains; every number in this post is from the fixed protocol.

In parallel, a second session probed the rest of TCM's surface: its parameters were already converged, using future frames made things 3% worse, a long-range match model saved 187 B, and recoding the renderer and carrier saved 0 B. The conclusion was that TCM had nothing left on its own — any kilobyte-scale win had to add a new source of information. The CNN is that source.

## The part that took the time

The compressed story is above. The honest story is that the first integer versions trained badly, and the bugs did not throw a single exception.

**The collapse.** The first working version trained perfectly for 55 frames, then exploded: the CNN's standalone byte count went from 3,779 B to 42,514 B by frame 59, and the training loss from 0.12 to 1.9 bits/px. Three different stabilisation schedules reproduced it somewhere between frames 34 and 70. The cause: the int8 quantisation used a *fixed* weight scale. As Adam pushed the weights up they saturated at ±127, the network lost its expressiveness, and it degenerated into an almost constant output. The fix was the per-tensor dynamic power-of-two scale and int32 master weights. The failure was invisible in the loss for dozens of frames — only the saturation ratio and the standalone byte count showed it coming.

**Then it learned, but 3× too slowly.** The next version did not collapse, but captured only 29% of the gain a float reference model got. A diagnostic that compares, for the same weights, the *direction* of the integer gradients with a float reference network found:

- the residual add cut the autograd graph, so **only the output head was training**;
- the exponent-alignment op divided by `2^s` in the forward and forgot the `2^-s` in the backward, so residual branches had gradients scaled by the wrong power of two, amplifying with depth (one tensor reached 5.5e24);
- one residual block contained *two* GELUs; the float reference has one, and the parameter count was identical, so nothing else caught it.

After fixing those, another round found two more Jacobian errors and a rounding bias in the integer Adam. Then a dedicated pass compared gradient directions again: the median cosine was **0.57** with a fixed scale, and **0.96–0.98** after the fixes. One more: the integer Adam had no bias correction, so the first ~25 frames trained at 1.6–6.5× the intended step size.

The lesson I would carry to any project like this: **bit-exactness tests are necessary but not sufficient.** Every version was perfectly reproducible on CPU and GPU — and trained in the wrong direction. The test that ended the hunt compares the *direction* of the integer gradients against a float reference. It is the only test that would have caught those bugs at once.

## Making it fast enough

The reference implementation ran at 1,498 ms per training step on a T4; the 20/10/6 schedule needs ~5,800 steps, which does not fit in 30 minutes. Cutting steps was not an option — each step reduction cost 0.5–1.1 KB — so the step itself had to get faster.

| change (all bit-identical to the reference, or separately verified)           |        T4 per step |
| ----------------------------------------------------------------------------- | -----------------: |
| reference implementation                                                      |           1,498 ms |
| FastModel (exact fp32 convolution path, fused backward)                       |           191.6 ms |
| grad32 (fp32 between quantisation points, still GPU-deterministic)            |           165.7 ms |
| GEMM on fp16 tensor cores (integer inputs are exact in fp16, fp32 accumulate) | **113.9 ms** |

The last row is below the 125 ms of the research float network. The remaining overhead was `torch.compile`: 68 graphs, 487 kernels, cold-compiled at first use, ~100 s of the cold start. Compiling one whole row at a time and capturing it in a CUDA Graph, keeping all per-frame changing values in static buffers so the graph is recorded once, disabling pointwise autotuning during the cold start, and overlapping rendering with decoding in a background thread got the official job to **15 min 55 s**.

![T4 inflation budget](/img/figs/t4_timing.png)

## Results

![token stream](/img/figs/token_stream.png)

|              |    #157 | fusion (step 1) | online CNN (step 2) |
| ------------ | ------: | --------------: | ------------------: |
| token stream | 105,372 |         100,466 |    **96,928** |
| archive      | 135,976 |         116,964 |   **113,426** |
| score        |  0.1033 |          0.0907 |    **0.0883** |

The official evaluation reports `SegNet 0.00011876`, `PoseNet 0.00000008`, `rate 0.00302103`, printed as `0.09` (exact **0.088296**). The 600-frame token stream is 96,928 B and decodes to the same 600 maps (sha `bb4e302a…`); the encoder/decoder per-frame state hashes match on the 5090, 5080 and T4.

## What I take away

- **Read how the rules charge you.** "Code is free, data is charged" produced both big wins here (fusion −19 KB, online training −3.5 KB). My first two days of geometry stuck with #157's learned coder and got −0.3%.
- **Validate on the strongest real baseline.** −11% on a weak baseline became −0.3% on the real encoder. The earlier you pay the real byte cost, the earlier you can stop.
- **Watch for information leaks.** The early motion-compensation inputs and the local-neighbour features both used information the decoder does not have, each worth ~1 KB / ~0.6 KB of imaginary gains. Ask of every input: does the decoder have it?
- **Integer training bugs do not throw.** A network that learns 3× too slowly is "working". Comparing the standalone byte count against a float reference, segment by segment, is what found them.
- **Determinism is a feature, not a chore.** Making the decode path integer-only is what made everything else possible; it also gave us per-frame state hashes that localise any desync to a frame.
- **Spend the resource that is not charged.** The challenge charges bytes and hands you 30 minutes of an otherwise idle GPU during CPU decoding. Zero-weight online training is a way to convert one into the other.

The code is in `submissions/tcm_online_nn/` in the PR; the frames come from #157's renderer and carrier, and the token coder is a modified integer implementation of #156's TCM (with a row-level API and one extra mixer input). Per the challenge's LLM policy, the PR lists what AI assistants contributed in `CLAUDE_CHANGES.md`; I reviewed the code and own the submission.

If you're working on this challenge, or on decode-time adaptation for video codecs, I'd love to compare notes.

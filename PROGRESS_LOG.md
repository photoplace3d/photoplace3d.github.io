# PhotoPlace Research Progress Log

Last updated: December 09, 2026

## Update 6 (December 09, 2026) - Sprint 6: Real-Time Virtual Light Insertion, Qwen Live 3DGS Material Editing, Multi-GPU Hardware Scaling, Calibrated Phone AR + Occlusion, & Outdoor Mip-NeRF 360

### Goal
Expand our physically-grounded digital-twin platform with interactive relighting, reversible language-guided material editing, multi-GPU hardware scaling, real-world phone AR registration/occlusion fixes, and outdoor scene generalization: (1) real-time virtual light insertion & 3D shadow relighting in zero-flicker 3DGRUT + Phone AR Studio, (2) Qwen live 3DGS material & pattern editing with 0.0 ms ongoing render overhead and bit-exact 1-tap revert, (3) multi-GPU hardware scaling across RTX A5000, RTX 6000 Ada, and Skipjack cluster GPUs, (4) fixing real-world Hilton phone AR registration/scale/occlusion bugs & removing default snow point cloud overlay, and (5) adding & benchmarking Outdoor Mode on real Mip-NeRF 360 scenes (`garden`, `bicycle`).

### What We Tested & Found
1. **Real-Time Virtual Light Insertion & Analytic 3D Shadow Relighting (3 ScanNet++ Rooms):**
   - Inserted Warm Floor Lamps (2900K), Cool Ceiling Spotlights (6200K), and Dual-Mood accent lighting directly into zero-flicker 3DGRUT at **+4.69 ms/frame** on RTX 6000 Ada (also fixed an upstream in-place primary-ray overwrite bug in `trace_exact_geometry_buffers` and voxel self-shadowing via normal bias + 7x7 GPU penumbra blur!).
2. **Qwen Language-Guided Live 3DGS Material & Pattern Editing (3 ScanNet++ Rooms, 0.0 ms Ongoing FPS Cost):**
   - Transformed real 3DGS floors into Botanical Floral Rugs / Polished Carrara Marble and cabinets into Brushed Stainless Steel directly in world-space 3DGS SH coefficients in **2.08 ms** (~225,000x faster than 2D `Qwen-Image-Edit` at 472.7 s and ~74,500x faster than isolated `Claude Opus 5.5` at 156.5 s), with **0.0 ms ongoing render penalty** (400->428 FPS pure OptiX), **100% 3D multi-view consistency across 64-frame orbits**, and **bit-exact 1-tap revert (`L1 = 0.000000`)**.
3. **Multi-GPU Hardware Scaling (RTX A5000 vs. RTX 6000 Ada + Skipjack H100/L40S/Blackwell):**
   - RTX 6000 Ada (Gen-3 RT) boosts Pure OptiX 3DGRUT **1.9x** (210.3 -> 403.1 FPS) and full interactive 1-pass shadow/relight/dynamic-toy pipelines **1.5x** (17-19 -> 25-28 FPS) while cutting MapAnything warm 6-view scan to 1.05 s (and **0.76 s on Skipjack H100 NVL!**).
4. **Real-World Phone AR Field Fixes + Studio Tab + Outdoor Mode:**
   - Removed the default floating X-Ray snow point cloud (`overlayMode=0`), added exact MapAnything `(K, R, t)` **Calibrated Room-Locked Photo-AR** with a real-time **GPU Depth-Occlusion Mesh** (`colorWrite: false, depthWrite: true`) and human eye-height metric scale calibration so placed tables & walking AstroToy respect real beds, floors, and walls pixel-for-pixel, plus added the **Studio** tab (draggable Virtual Light + Qwen Material Editor + 1-tap Revert) and **Indoor/Outdoor Mode** toggle!
5. **Real Outdoor Scene Generalization (Mip-NeRF 360 `garden` & `bicycle`):**
   - Sparse 8-view unposed Outdoor Mode achieved **4.1 cm camera ATE / 14.0 cm Chamfer** on `garden` (3.18 s) and **11.1 cm Chamfer / 0.720 F1@10cm** on `bicycle` (1.45 s), plus real-time Sun-Angle / Golden Hour / Dusk Patio Lamp relighting and Qwen courtyard material editing in 3DGRUT!
---

## Update 5 (December 09, 2026) - Sprint 5 & Large-Scale Multi-Dataset Scale-Up: 126-Room PlaceIt3D, 20-Room LoopMap SfM Ablation, 12-Room 3DGRUT Scale-Up, Zero-Flicker C++ Fix, 8-Way SOTA & 10-Room 2AFC Study

### Goal
Bring every benchmark to full paper-grade scale and close every visual-artifact, baseline, and human-study gap: (1) scale Official PlaceIt3D ScanNet v2 placement evaluation to ALL 126 furniture-scale test rooms (701 tasks), (2) scale our ScanNet++ SfM ablation (Meta LoopMap + ARKit Sim(3) vs. MapAnything) to 20 real rooms (80 full reconstructions), (3) scale 26s PhotoPlace-AnySplat + Floor-Safe Floater Pruning + Zero-Flicker 3DGRUT to 12 diverse ScanNet++ rooms across 6 furniture categories, (4) permanently fix 3DGRUT frame-to-frame video flicker via a 2-file C++/CUDA patch and verify Phone AR PWA flicker status, (5) add Qwen/Qwen-Image-Edit (20B) and Isolated Claude Opus 5.5 coding agent baselines to our 4-room head-to-head suite, and (6) deploy our expanded 10-room Blind 2AFC Human Evaluation Study (`human-eval/`, 47 pairs).

### What We Tested & Found
1. **Full Official PlaceIt3D ScanNet v2 Benchmark (ALL 126 Furniture-Scale Test Rooms, 701 Tasks):**
   - Evaluated 100% of furniture-scale official test rooms in `placeit3d_test.h5` with exact ScanNet v2 GT meshes and 95% bootstrap CIs:
   - Commercial AR Naive: 41.7% GT coll-free, 39.7% sunlit, 30.4% full success.
   - Official PlaceIt3D Protocol (ICCV'25, Geom Only): 98.4% GT coll-free, 50.0% sunlit, 84.7% full success (0.20 ms) — zero relighting/shadows.
   - **PhotoPlace-Lang (Ours + SV-HDR Light Field):** **98.4% GT coll-free**, **92.9% sunlit lighting satisfaction [88.1, 96.8] (+42.9 pts!)**, and **90.4% full success [88.2, 92.6]** (non-overlapping 95% CI vs. PlaceIt3D!) in 0.22 ms.
2. **Scaled 20-Room ScanNet++ SfM Front-End Ablation (80 Reconstructions, 95% CIs):**
   - Raw scale-free LoopMap suffers 71.9 cm raw Chamfer error (scale ambiguity), breaking metric furniture sizing.
   - Pairing **Meta LoopMap (20v) + ARKit 7-DoF Sim(3)** slashes full-room Chamfer by **40.6%** (20.7 -> **12.3 cm**), delivers a non-overlapping 95% CI jump in F1@5cm (**0.693** vs. 0.452), cuts floor-Z error to **1.48 cm**, and achieves top Collision F1 (**0.948**)!
   - Meanwhile, **MapAnything + ARKit (10v)** remains **3.5x faster (2.46 s vs. 8.53 s)**, natively metric without Sim(3), and sharpest on observed surface accuracy (**5.38 cm**) & pose rotation (**0.30 deg**).
3. **Root-Cause Diagnosis & Permanent C++/CUDA Fix of 3DGRUT Video Flicker + Floor-Safe Pruning (3 Full 3DGRT + 12 Fast 26s ScanNet++ Rooms):**
   - Traced video flicker and flashing floor blobs to two upstream bugs in NVIDIA 3DGRUT Playground: (a) `playgroundKernel.cu` never wrote `params.rayHitDistance`, leaving `hyb_raw["pred_dist"]` as raw uninitialized `torch::empty(...)` CUDA memory read by both `obj_mask` and `trace_floor_glossy_reflection`, and (b) `hybridTracer.cpp` destroyed stack-allocated `cuEnvMap` before asynchronous `optixLaunch` finished.
   - Patched `playgroundKernel.cu` (`firstMeshHitT`) and `hybridTracer.cpp` (`torch::full` + `cudaStreamSynchronize`), dropping stationary-camera flicker to **0.000000 L1**, re-rendering ALL 8 overview videos + 5 matched 2AFC videos cleanly, and confirming the Live Phone AR WebXR PWA (deterministic Three.js PBR) NEVER flickers.
   - Added a metric floor-slab guard (`|z - z_floor| <= 24 cm`) to geometry-guided floater pruning: clears mid-air fog veils with **0 floor holes** and boosts OptiX FPS +24–49% on full 3DGRT rooms and across all **12 ScanNet++ fast 26s rooms** across 6 diverse ABO furniture categories!
   - Generated close-up dynamic shadow proof (`dynamic_astrotoy_shadow_proof.png`) verifying AstroToy's walking, kicking, and jumping shadows.
4. **8-Way SOTA + Isolated Agentic Baseline & Expanded 10-Room Blind 2AFC Human Evaluation Study (`human-eval/`):**
   - Ran **Qwen/Qwen-Image-Edit (20B)** (473 s/frame (far-BG L1=0.0754)) and **Isolated Claude Opus 5.5** (156.5 s/frame (far-BG L1=0.00026, 4/4 succeeded), zero repo context, pure self-authored Python) on all 4 real ScanNet v2 / ScanNet++ head-to-head rooms.
   - Built & mirrored our zero-CAPTCHA Blind 2AFC Human Study (`human-eval/`, Cloudflare Worker D1 + Local Preview mode, 3 forced-choice criteria, keyboard shortcuts, synchronized dual-video playback, Admin 95% Wilson CI leaderboard) expanded across **10 real rooms (47 total pairs: 40 static stills + 5 synchronized 3D orbit/toy videos + 2 attention checks)**!
---

## Update 4 (December 09, 2026) - Sprint 4: Tight-Clutter Multi-Room Stress Tests, Live Phone AR PWA + 3-Engine Physics Benchmark, & Dynamic Articulated Toy in 3DGRUT

### Goal
Directly stress-test PhotoPlace beyond single chairs in open space: (1) tightly pack 2-4 diverse non-chair furniture categories amidst real room clutter across all 3 datasets, (2) build an installable Android Chrome WebXR + iOS fallback Phone AR PWA with real-time zero-penetration ricochet collision physics & benchmark 3 physics engines (PhotoPlace OBB-SDF vs PyBullet 3D vs Skild AI Steel / Newton 1.8 GPU), and (3) prove dynamic articulated toy locomotion + Qwen surface physics + interactive bouncing ball in live NVIDIA 3DGRUT via in-place OptiX BVH refitting.

### What We Tested & Found
1. **Tight-Clutter Multi-Furniture Stress Tests (9 Diverse Rooms Across 3 Datasets):**
   - **3DGRUT Tight-Clutter Multi-Asset Showcase:** Packed 4 diverse non-chair assets per room (Bookshelf, Side/Coffee Table, Compact Desk, Ottoman, Bench, Floor Lamp, Planter) across 3 ScanNet++ rooms (`07ff1c45bb`: 4/4 GT valid, 8.1 cm mean clearance; `acd69a1746`: 4/4 GT valid, 6.2 cm; `9071e139d9`: 4/4 GT valid, 10.2 cm) — 12/12 tight insertions with zero clipping and crisp foreground occlusion across smooth elliptical orbits.
   - **6-Room Cross-Dataset Gallery:** Packed 2-3 non-chair items tightly (6-26 cm clearance) across ScanNet v2 (`scene0046_00`, `scene0011_01`, `scene0050_00`, `scene0084_00`), ScanNet++ (`1b75758486`), and ARKitScenes Val (`41069021`) with 7 cm low-clutter shoe detection & Z-buffer occlusion.
2. **Live Phone AR Installable PWA & 3-Engine Physics Benchmark (RTX A5000, 3 ScanNet++ Rooms):**
   - Built a 1-command HTTPS PWA (`scripts/launch_phone_ar_demo.sh` via `cloudflared`) supporting Android Chrome native WebXR `immersive-ar` + iOS rear-camera fallback, 12 Amazon ABO `.glb` items, live 6-photo MapAnything GPU room scanning, CC0 rigged dynamic toys (`RobotExpressive.glb`, `Fox.glb`, `CesiumMan.glb`), arcade ricochet non-penetration physics, furniture-to-furniture collisions, Android haptics, impact shockwave ripples, and smart tabletop snapping.
   - **3-Engine Physics Benchmark:** PhotoPlace OBB-SDF (`0.77 ms/step`, `1,323 Hz`, `0.02 s` setup, **`0.00 cm` max penetration**, 0 MB GPU contention) vs. PyBullet 3D (`1.03 ms/step`, `0.14 s` setup, `2.37 cm` voxel slop) vs. Skild AI Steel / Newton 1.8 GPU (`14.22 ms/step`, `109.3 s` cold Warp JIT / `0.40 s` warm, `2.37 cm` voxel slop). OBB-SDF is 18.5x faster than Steel for single-room live phone AR with zero GPU contention against 3DGRUT!
3. **Dynamic Articulated Walking Toy ("AstroToy") + Qwen Surface Physics in Real-Time 3DGRUT:**
   - Using fixed-topology UV-textured PBR meshes + in-place OptiX BVH refitting (`rebuild_bvh_if_needed(force=True, rebuild=False)` = **4.11-4.14 ms/frame**!), AstroToy walks, hops, and kicks an interactive checkered space ball with moving floor shadows, glossy hardwood reflections, and foreground sofa/chair occlusion at **15.1 FPS** on walnut hardwood (`9071e139d9`, Qwen μ=0.40) and **12.3 FPS** on carpet (`07ff1c45bb`, Qwen μ=0.88).
---

## Update 3 (December 09, 2026) - Sprint 3: Official PlaceIt3D Head-to-Head, Reason2Relight-Lite (Qwen 7B & 30B), PhotoPlace-AnySplat (+18% RT), Glossy Reflections & ARKitScenes Val

### Goal
Execute a full paper-grade comparative & systems sprint: (1) benchmark directly head-to-head against official PlaceIt3D (ICCV'25) plus 5 close baselines on official PlaceIt3D ScanNet v2 scenes and ScanNet++, (2) evaluate VLM-guided 3D material inference (Reason2Relight-Lite with local Qwen2.5-VL-7B & Qwen3-VL-30B-A3B) against Matthias Niessner's IIF (CVPR'26) and Marigold-IID, (3) fine-tune indoor scale-regularized PhotoPlace-AnySplat for <30s artifact-free 3DGRUT onboarding, (4) upgrade Shadow-Aware 3DGRUT with material-conditioned glossy hardwood reflections and C-infinity smooth elliptical orbits, and (5) test zero-shot generalization on unseen ARKitScenes Validation iPhone rooms across 4 furniture categories.

### What We Tested & Found
1. **Direct Head-to-Head vs. Official PlaceIt3D (ICCV'25) + 5 Close Baselines (97 Tasks across 16 Official ScanNet v2 Rooms + 4-Room 7-Way Visual Suite):**
   - **Controlled Placement (97 tasks, 16 real ScanNet v2 rooms, 95% bootstrap CIs):** Commercial AR Naive gets only 33.0% GT collision-free (27.8% full success), LayoutGPT-VLM (Qwen2.5-VL-7B) gets 9.3% GT collision-free (6.2% full success in 1161 ms), official PlaceIt3D Protocol gets 100.0% collision-free but only 31.2% sunlit lighting satisfaction and ZERO relighting, while **PhotoPlace-Lang** achieves **96.9% GT collision-free**, **86.6% full success** in **0.2 ms**, and **75.0% sunlit lighting satisfaction (2.4x PlaceIt3D)**!
   - **7-Way End-to-End & Decoupled Rendering:** 2D SDXL Inpainting (5.45 s/frame) hallucinates completely different chairs across viewpoints and breaks 3D consistency; Oxford PIXLRelight (5.72 s/frame) introduces severe background drift (L1=0.0356); PlaceIt3D is unlit; Pure 3DGRUT lacks floor shadows/reflections; **PhotoPlace** matches room illumination, casts soft floor shadows, and preserves far-field background to 0.000001 L1 across views!

2. **Material Estimation — Reason2Relight-Lite (Local Qwen 7B & 30B) vs. Niessner's IIF (CVPR'26) & Marigold-IID:**
   - Evaluated uniformly on all 4 official Bitterli/Niessner synthetic indoor rooms (kitchen, bedroom, livingroom, bathroom) plus 3 real ScanNet++ rooms.
   - Fixing affine scale collapse via zero-centered albedo leveling + L1 absolute roughness/metallic voxel fusion made **Reason2Relight-Lite (Local Qwen2.5-VL-7B, $0)** beat IIF (CVPR'26) and Marigold-IID on Albedo (20.06 vs 19.59 dB), Roughness RMSE (0.2911 vs 0.2929), and **Metallic RMSE (0.1087 vs 0.3704 — 3.4x lower error!)**. Scaling our local VLM from 7B to simagent's 60 GB Qwen3-VL-30B-A3B-Instruct achieved the BEST overall Roughness RMSE=0.2411 (-17.7% lower error than Nießner's IIF CVPR'26!), Metal RMSE=0.1335 (2.8x lower than IIF), and boosted metallic part detection 220x over 7B (IoU=0.0493 / Part F1=0.126)!
   - On real ScanNet++ floors, Reason2Relight-Lite cleanly separated satin walnut hardwood (r=0.35, m=0.00) from matte office carpet (r=0.85-0.87, m=0.00), whereas Marigold-IID hallucinated m=0.48-0.75 false metal on wood/carpet!

3. **Fast Track B Onboarding — PhotoPlace-AnySplat (Indoor Fine-Tuning + Isotropy Reg -> +18% OptiX RT Speedup!):**
   - Fine-tuned AnySplat's 32.8M Gaussian head on 24 (v2) and 60 (v3) real indoor ARKitScenes rooms with ray-tracing-friendly isotropy & max-scale regularization.
   - **Systems Discovery:** Regularizing Gaussian aspect ratios slashed needle splats (>8:1) **135x** (20.3% -> 0.15-0.26%), eliminated bookshelf/floor wire streaks inside NVIDIA 3DGRUT, and shrank OptiX BVH overlap to boost live ray-tracing speed by **+18.1% (51.3 -> 60.6 FPS)** in just 26 s total onboarding (36x faster than 15.5-min 3DGRT)!

4. **Material- & Shadow-Aware 3DGRUT v3 + Smooth C-Infinity Elliptical Orbits + End-to-End 26s Fast PLY:**
   - Replaced jittery circular/random orbits with true C-infinity closed parametric 3D elliptical paths inside the collision-free room interior (max jerk <= 0.00056 m!).
   - Wired Reason2Relight-Lite floor materials directly into 3DGRUT: glossy walnut wood automatically activates roughness-calibrated crisp shadows + OptiX planar Fresnel floor reflections (max alpha 13.0%, 13.7-13.9 FPS), while matte carpet skips reflections completely (+0.03 ms) for 24.1-25.0 FPS live — running end-to-end even on our 26-second PhotoPlace-AnySplat .ply with 0.000000 far-field leak!

5. **3rd Real-World Dataset Generalization (ARKitScenes Validation iPhone Rooms + 4 Furniture Categories):**
   - Verified zero-shot transfer to unseen official ARKitScenes Validation real iPhone rooms (2.45 s MapAnything recon) across 4 ABO furniture categories (armchair, coffee table, standing floor lamp, storage cabinet).
6. **Automated Blind 2AFC VLM-Judge Proxy (`Qwen3-VL-30B-A3B`, 48 Position-Swapped AB+BA Trials):**
   - On strictly unlabeled side-by-side pairs, PhotoPlace achieved 62.5% overall preference vs. PlaceIt3D (unlit) and 87.5% vs. 2D SDXL Inpainting (transparently reported as an automated VLM-judge proxy).

---

## Update 2 - Sprint 2: Shadow-Aware 3DGRUT, Cluttered NeuralRT v2, 28s Fast 3DGS & Language Placement

### What We Tested & Found
1. **Shadow-Aware 3DGRUT:** Analytic floor-plane 64^3 voxel shadow marching (+1.4-3.0 ms) achieved 24-26 FPS with 0.0000 far-field leakage across 3 ScanNet++ rooms.
2. **Cluttered Cycles v2 (1,100 scenes) & NeuralRT v2:** Boosted cluttered unseen-furniture PSNR by +9.65 dB (to 35.79 dB) and cut synthetic far-field leak 35x, while proving analytic 3D floor-plane gating is strictly needed on sparse real depth maps.
3. **28s MapAnything-Init 3DGS:** Cut room setup 33x (15.5 min -> 27.8 s) with better LPIPS (0.2428 vs 0.2521) and direct 51.6 FPS loading in 3DGRUT.
4. **Language & Lighting Placement (30 ScanNet++ tasks):** Reached 93.3% GT collision-free accuracy in ~54-123 ms with calibrated 14 cm safety margin.

---

## Update 1 - Sprint 1: End-to-End Feasibility, Baselines & Dual-Track Prototype

### What We Tested
1. **Digital Twin & Geometric Collision (5 ScanNet++ rooms):** MapAnything (+ARKit) hit 6.6 cm metric accuracy (18x better than VGGT, ~3x better than raw iPhone LiDAR), 0.9 cm floor error, and 0.955 collision F1 in <10 ms.
2. **Spatially-Varying Room Lighting & Track A NeuralRT v1:** 0.03 ms SV-HDR field + 135 FPS NeuralRT v1 (38.5 dB clean PSNR, 430x faster than Oxford PIXLRelight at 3.21 s/frame).
3. **Track B NVIDIA 3DGRUT:** Hybrid Gaussian-mesh ray tracing across 3 ScanNet++ rooms at ~50 FPS (1-pass) / ~28 FPS (4x MSAA).

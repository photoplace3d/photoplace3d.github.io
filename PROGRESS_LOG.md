# PhotoPlace Research Progress Log

Last updated: December 09, 2026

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

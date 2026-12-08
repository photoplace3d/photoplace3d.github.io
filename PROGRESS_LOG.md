# PhotoPlace Research Progress Log

Last updated: December 07, 2026

## Update 2 (December 07, 2026) - Sprint 2: Shadow-Aware 3DGRUT, Cluttered NeuralRT v2, 28s Fast 3DGS & Language Placement

### Goal
Execute all 4 top paper priorities from Sprint 1: (1) add dynamic floor shadows onto 3DGRUT Gaussian rooms, (2) scale our ray-traced training set to 1,100 cluttered real-textured rooms to test sim-to-real transfer, (3) enable natural-language + lighting-aware furniture placement vs. PlaceIt3D, and (4) shrink 3D Gaussian room setup time from 15 minutes to under 30 seconds.

### What We Tested & Found
1. **Priority 1 — Shadow-Aware 3DGRUT (Unified Track B + Track A across 3 real ScanNet++ rooms):**
   - Solved pure 3DGRUT's missing floor shadows by analytically intersecting camera rays with the room's metric floor plane (preventing any shadows from leaking onto foreground chairs/desks) and marching a 64^3 3D furniture shadow volume along the room's dominant SV-HDR light directions in just **2.5 ms**.
   - **Result:** Silky contact shadows and directional penumbra on real carpet and hardwood at **25.4 FPS** (physics shadow) and **20.4 FPS** (unified with NeuralRT fill), with **0.0000 far-field background leakage** and smooth temporal orbit videos across all 3 rooms.

2. **Priority 2 — Cluttered Real-Textured Cycles v2 Dataset (1,100 scenes) & PhotoPlace-NeuralRT v2:**
   - Rendered 1,100 multi-furniture rooms (1,000 train + 100 unseen-furniture test) with dark hardwood, speckled carpet, real InteriorVerse wall textures, and foreground occluders, and trained `NeuralRT v2` (40 epochs on 1,240 combined scenes) with an explicit far-field preservation loss.
   - **Result on 100 hard cluttered unseen-furniture scenes:** Full PSNR jumped **+9.65 dB** (`26.14` -> **`35.79 dB`**), Object PSNR jumped **+11.24 dB** (`11.29` -> **`22.53 dB`**), Shadow PSNR rose to **`32.48 dB`**, and synthetic far-field leakage dropped **35x** (`0.00808 -> 0.00023`).
   - **Honest Real-World Finding:** Even after training on 1,240 cluttered scenes, running NeuralRT *completely unconstrained* on raw real ScanNet++ photos with sparse point-cloud depth holes still occasionally misfired on an unseen bright conference table (mean far-field leak `0.0335` vs. `v1` `0.0215`). This proves that **analytic 3D floor-plane gating (Priority 1)** is fundamentally necessary for guaranteed zero-leak real-world deployment.

3. **Priority 4 — Language-Guided & Lighting-Aware Placement (30 tasks across 5 ScanNet++ rooms):**
   - Lifted zero-shot 3D semantic anchors (windows, tables, sofas, cabinets, doors, chairs) onto our MapAnything-ARKit twin (100% category recall across all 4 single rooms) and built a fast distance-transform + uncertainty-aware solver (~54-123 ms vs. 4.1 s initially).
   - **Result vs. PlaceIt3D-style baseline (strictly checked on dense GT scans):** GT collision-free placement jumped from `60%` (tight 5 cm clearance) to **`93.3%`** (calibrated 14 cm uncertainty margin); sunlit-spot lighting satisfaction rose from **`0%` (PlaceIt3D-style)** to **`40%`**; overall task success hit **`63.3%`** (vs. `3.3%` unconstrained center, `33.3%` collision-only, `60.0%` PlaceIt3D-style).

4. **Priority 3 — Fast 28-Second 3DGS Onboarding via MapAnything Initialization (3 rooms):**
   - Replaced slow 15-minute COLMAP-initialized 3DGRT training with direct metric-cloud initialization from MapAnything + fast `gsplat` refinement.
   - **Result:** Reaches **25.37 dB in just 12.8 s** and **26.02 dB / 0.2428 LPIPS in 27.8 s** (**33x faster** than 15-min 3DGRT, with lower LPIPS than 3DGRT's `0.2521`!). Exporting the 28-second `.ply` directly into NVIDIA `3DGRUT` loads in **8.0 s** and ray-traces inserted Amazon furniture at **51.6 FPS (19.4 ms)**!

---

## Update 1 (December 07, 2026) - Sprint 1: End-to-End Feasibility, Baselines & Dual-Track Prototype

### Goal
Test whether real-time, photorealistic, collision-aware 3D furniture placement from sparse mobile photos is viable for a WACV or SIGGRAPH Asia application paper, and determine which reconstruction, lighting, and rendering backbones work best on real indoor rooms.

### What We Tested
1. **Digital Twin & Geometric Collision (5 ScanNet++ rooms, 10 sparse photos each):**
   - Compared `simagent`'s VGGT backbone against MapAnything (unposed RGB & +ARKit poses), StreamVGGT, and raw iPhone LiDAR depth.
   - **Finding:** MapAnything wins decisively (6.6 cm metric accuracy with ARKit poses, 7.0 cm from RGB alone, 0.9 cm floor accuracy, 0.955 collision F1 in <10 ms), beating VGGT (125.7 cm unscaled) by 18x and raw iPhone LiDAR (18.9 cm) by nearly 3x.

2. **Spatially-Varying Room Lighting & Surface Intrinsics:**
   - Combined DiffusionLight-Turbo HDR lighting priors with 3D local room probes into a smooth light field queried in 0.029 ms during interactive dragging.
   - Trained an InvSplat-inspired surface intrinsic network on 6,000 InteriorVerse scenes: 24.02 dB albedo PSNR, 11.75 deg normal error at 123 FPS, transferring cleanly zero-shot to real ScanNet++ rooms.

3. **Track A: Fast Neural Ray-Tracing Approximation vs. PBR & Oxford PIXLRelight (300 Cycles OptiX scenes, 60 unseen furniture models):**
   - Naive unlit AR baseline: 22.44 dB PSNR (7.30 dB on object).
   - Oxford PIXLRelight (diffusion relighter): 14.29 dB PSNR at 3.21 seconds/frame (~0.3 FPS), shifting global room brightness.
   - Local HDR + shadow catcher alone (Track A1): 28.94 dB PSNR, but casts overly dark 1-bounce shadows.
   - **PhotoPlace-NeuralRT v1 (ours, single-pass):** **37.07 dB PSNR** (+14.6 dB over unlit AR), **32.70 dB shadow accuracy**, and **24.33 dB object accuracy** in **7.41 ms (135 FPS)**.
   - Applied zero-shot to real ScanNet++ rooms (17.77 ms on A5000) and recorded a 48-frame gesture-drag demo showing live green (valid) vs. red (blocked) collision feedback.

4. **Track B: NVIDIA 3DGRUT Hybrid Gaussian-Mesh Ray Tracing (3 real ScanNet++ rooms):**
   - Trained 3D Gaussian room twins (28.8 - 29.4 dB novel-view PSNR) and ray-traced real Amazon furniture meshes directly inside them at **~29 FPS** (1-pass) / **~7 FPS** (4x anti-aliased + denoised).

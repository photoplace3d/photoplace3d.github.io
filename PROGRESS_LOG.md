# PhotoPlace Research Progress Log

Last updated: December 07, 2026

## Update 1 (December 07, 2026) - End-to-End Feasibility, Baselines & Dual-Track Prototype

### Goal
Test whether real-time, photorealistic, collision-aware 3D furniture placement from sparse mobile photos is viable for a WACV or SIGGRAPH Asia application paper, and determine which reconstruction, lighting, and rendering backbones work best on real indoor rooms.

### What We Tested
1. **Digital Twin & Geometric Collision (5 ScanNet++ rooms, 10 sparse photos each):**
   - Compared `simagent`'s VGGT backbone against MapAnything (unposed RGB & +ARKit poses), StreamVGGT, and raw iPhone LiDAR depth.
   - **Finding:** MapAnything wins decisively (6.6 cm metric accuracy with ARKit poses, 7.0 cm from RGB alone, 0.9 cm floor accuracy, 0.955 collision F1 in <10 ms), beating VGGT (125.7 cm unscaled) by 18x and raw iPhone LiDAR (18.9 cm) by nearly 3x.

2. **Spatially-Varying Room Lighting & Surface Intrinsics:**
   - Combined DiffusionLight-Turbo HDR lighting priors with 3D local room probes into a smooth light field queried in 0.03 ms during interactive dragging.
   - Trained an InvSplat-inspired surface intrinsic network on 6,000 InteriorVerse scenes: 24.02 dB albedo PSNR, 11.75 deg normal error at 123 FPS, transferring cleanly zero-shot to real ScanNet++ rooms.

3. **Track A: Fast Neural Ray-Tracing Approximation vs. PBR & Oxford PIXLRelight (300 Cycles OptiX scenes, 60 unseen furniture models):**
   - Naive unlit AR baseline: 22.44 dB PSNR (7.30 dB on object).
   - Oxford PIXLRelight (diffusion relighter): 14.29 dB PSNR at 3.21 seconds/frame (~0.3 FPS), shifting global room brightness.
   - Local HDR + shadow catcher alone (Track A1): 28.94 dB PSNR, but casts overly dark 1-bounce shadows.
   - **PhotoPlace-NeuralRT (ours, single-pass):** **37.07 dB PSNR** (+14.6 dB over unlit AR), **32.70 dB shadow accuracy**, and **24.33 dB object accuracy** in **7.41 ms (135 FPS)**.
   - Applied zero-shot to real ScanNet++ rooms (17.77 ms on A5000) and recorded a 48-frame gesture-drag demo showing live green (valid) vs. red (blocked) collision feedback.

4. **Track B: NVIDIA 3DGRUT Hybrid Gaussian-Mesh Ray Tracing (3 real ScanNet++ rooms):**
   - Trained 3D Gaussian room twins (28.8 - 29.4 dB novel-view PSNR) and ray-traced real Amazon furniture meshes directly inside them at **~29 FPS** (1-pass) / **~7 FPS** (4x anti-aliased + denoised).
   - Delivers razor-sharp occlusion behind real foreground chairs and desks, plus real reflections, across full walk-around orbits - but baked Gaussians do not natively catch new cast floor shadows.

### Key Takeaway for Next Sprint
Combine **Track B's exact 3D occlusion & reflections** with **Track A's 7 ms neural shadow head**, and broaden training data with real room textures so real-world transfer needs zero post-hoc masking.

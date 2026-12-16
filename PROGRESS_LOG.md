# PhotoPlace Research Progress Log

Last updated: December 16, 2026

## Update 15 (December 16, 2026) - Phase 3 Final Audit (`Y51`-`Y58`), Heading-Corrected `envmap3` 5-Method Table (`25.80 dB` Raw), & `Pi3X` Live Phone SfM Default

### Final Audited Findings & Engineering Upgrades
1. **Y51 Mitsuba HDRI Compass Heading Fix (All 5 Methods Re-Rendered & Uniformly PNG-Scored):**
   - Fixed 180° (PhotoPlace, GI-GS, IRGS) & 90° (R3DG, SVG-IR) compass offsets against Mitsuba's `u = atan2(x, -z)/(2pi)` across all 5 methods on calibrated `iif_livingroom` & `iif_kitchen` (`envmap3_gt`, 2-room mean vs. Black `17.32 dB` & Flat Grey `20.73 dB`):
   - **PhotoPlace 1-Bounce (GT geom & lights, Y16; GI head OFF per Y1):** **`25.80 dB` raw & scale-inv PSNR** (`27.26` LR / `24.34` Kit), **`0.7050` SSIM**, physical scale **`x1.009 / x0.881`** (zero brightness fudge!), **`r = 0.8110`** log-luma corr, `0.7006` log-luma SSIM (`0.11 / 0.115` mean level).
   - **GI-GS (ICLR'25):** `4.37 dB` raw / `23.80 dB` scale-inv (`x0.026 / x0.023`), `r = 0.5597` (`0.67-0.74` skybox wall bleed).
   - **SVG-IR (CVPR'25):** `5.74 dB` raw / `23.58 dB` scale-inv (`x0.034 / x0.026`), `r = 0.6288` (`0.57-0.66`).
   - **IRGS (CVPR'25):** `7.96 dB` raw / `22.34 dB` scale-inv (`x0.039 / x0.044`), `r = 0.4726` (`0.49-0.52`).
   - **R3DG (ECCV'24, failed on indoor rooms, Y19):** `11.52 dB` raw / `20.90 dB` scale-inv (`x0.067 / x0.132`), `r = 0.1744`.
2. **Y54 Like-for-Like Stage-1 Plain-3DGS Comparison (ScanNet++ Strict-56):**
   - Added Stage-1 plain-3DGS baselines (`GI-GS 25.95 dB` in `39.1 min`, `SVG-IR 25.99 dB` in `23.2 min`, `IRGS 25.93 dB`) alongside PhotoPlace strict-56 MCMC (`26.34 dB` in `1.99 min`, `~0.4 dB` like-for-like lead in `12-20x` less Stage-1 time, cleanly separated from `44-128 min` Stage-1+2 relightable training).
3. **Phone AR WebGL, Throw Mode, & `Pi3X` Live SfM Default (`Y48`, `Y52`-`Y58`):**
   - `Y52` & `Y48`: `renderer.render` wrapper tracks light & visible shadow-caster matrices (`0%` wrong WebXR shadow pixels, `0` stale pixels on modal open, `0` idle shadow passes) and extracts full `(-pi, +pi]` quaternion yaw (`0/45/90/120/180/-135 deg` exact).
   - `Y53` & `Y57`: Untouched scanned furniture stays uncovered (selected target wireframe outline only until struck); `set_pinned_obbs` early-returns on unchanged pins and `ar_games.js` excludes `arena_ver` from mesh cache keys (`10_impulse_rebuild.mjs`: `0/30` rebuilds, `0` shader links, `0` GPU buffers).
   - `Y55`, `Y56`, `Y31`, `Y2`, `Y11`: Exact 2D AABB prop separation (`0/12` rooms over `0.14 m`, max tick-1 jump `0.11 m`), `ROOM_LIGHTING_VERSION = 2` auto-refresh for saved scans (`live_scan` `25.7 -> 65.5 deg`), falling vase strictly dissipative (`3.90 -> 2.71 J`), restored saved GI checkpoint proxy (`30.75 / 26.90 / 27.87 dB`), and fixed NeuralRT left-right SH flip `[1, 4, 5]`.
   - `Y58` + `Pi3X` Default SfM: `Pi3X` (`yyfz233/Pi3X`) is now the default live phone SfM backend (`--sfm-backend mapanything` fallback), with center-crop aspect matching, persisted per-keyframe `pixel_window`, and orientation-invariant focal normalization for mixed portrait/landscape captures.
---

## Update 14 (December 16, 2026) - Comprehensive Phase 3 Scientific & Engineering Audit (Claude Review Y1-Y50 Addressed)

### Major Fixes & Honest Re-Evaluations
1. **Relightable 3DGS Re-Scoring & Strict 56-View PhotoPlace MCMC (Y14-Y19):**
   - Fixed `DirectLightMap.cuda()` silent fallback in `scripts/run_relight3dgs_job.py` (Y14): `SVG-IR` NVS jumped **+11.0 dB** (`28.37 / 25.27 dB` IIF, `22.72 / 24.32 dB` ScanNet++), while `R3DG` confirmed convergence failure on indoor rooms (`11.4-16.2 dB`, Y19).
   - Fixed Y-up zenith orientation + matched `2x`/`5x` Mitsuba GT HDRI scales (Y15) and added scale-invariant linear-HDR PSNR, log-luminance correlation, and Black (`17.32 dB`) / Flat-Grey (`20.73 dB`) reference rows (Y17): `GI-GS` `23.75 dB` (`r=0.625`), `PhotoPlace 1-bounce (w/ GT geom & lights, Y16)` `23.10 dB` (`r=0.719`), `SVG-IR` `22.68 dB` (`r=0.580`), `IRGS` `22.32 dB` (`r=0.435`), `R3DG` `20.57 dB` (`r=0.148`).
   - Trained strict zero-leakage 56-train / 8-unseen-test PhotoPlace `gsplat MCMC` (`scripts/train_photoplace_scannetpp_strict56.py`, Y18): **`25.90 dB / 0.8975 SSIM / 0.1377 LPIPS`** on `9071e139d9` (`1.99 min`, `0.93 GB`, `261 FPS`; still **+8.49 dB** vs. `AHa-3D 1.0` `17.41 dB` in `8.8x` less time) and **`26.77 dB / 0.8862 / 0.1073`** on `07ff1c45bb` (`1.98 min`, `593 FPS`) -> mean **`26.34 dB / 0.8919 SSIM`** in `1.99 min` (`22-64x` faster than Relightable 3DGS!).
2. **GI Residual Head & NeuralRT Honest Boundary Disclosures + Code Fixes (Y1-Y12):**
   - Reported cross-renderer Mitsuba IIF degradation (**-5.5 to -9.4 dB** across all GI checkpoints, Y1) and disabled `--apply-gi-head` by default in `eval_photoplace_on_iif_testbed.py`; fixed dimming-sign bug in `gi_residual_head.py` (Y2), SyncLight L-channel intensity encoding in `eval_cycles_arbitrary_lights_gt.py` (Y5), NeuralRT horizontal-flip SH negation in `train_neural_rt.py` (Y11), and empty-mask exact `1.0` identity in `neural_rt.py` (Y12).
   - Dropped 4-split mean & `+2.37 dB` headline; reported per-split & exact same-pair SyncLight comparison (`30.61 vs 31.02` Real, `26.31 vs 26.59` BK; statistical tie within 2.4-6.3 dB CIs), honest 3D direct+head FPS (`25-34 FPS`), and `NeuralRT` leak/shadow ratio (`v1=0.44` cleanest vs. `v2=1.11`, `v3=0.93`).
3. **Visual Turing Study Sanitization & Floor-Effect Disclosure (Y21-Y26):**
   - Disclosed pilot 4-AFC floor effect (`n=10`, PhotoPlace tied with unlit paste `1/10` / `0/10`, min Fisher `p=0.58`), removed all 24 blurry `s12_*` lineups & duplicate `arkit_41069021` controls, stripped plaintext answer keys from public manifests into `runs/*/private_answer_key.json`, enforced unique rooms per rater in `turing.html`, replaced biased pairwise attention check in `human-eval/app.js`, and gated formal human voting on photographed real-object controls (Y23).
4. **AR Impulse Physics (`Y27-Y36`) & Phone WebGL Lighting/Shadows (`Y37-Y50`) — 24/24 Verified:**
   - Word-boundary semantic+volume prior (`semantic_heuristic_prior`), `VLSplat-Lite` scanned twin wiring (`0/99` untouched drift across 13 rooms), non-tunneling parent support (`0` frames below tabletop) + prop-prop momentum transfer, exact Three.js quaternion sync (`0.0 cm / 0 deg` error), Coulomb friction (`1.02-1.25x`), energy-conserving CRC32 exact 10-shard partition (`0%` gap/`0%` overlap), and `spawnImpactFx` fix (`31/31` pytest + `4/4` JS green).
   - Headless Chromium verified all 14 WebGL fixes (`01_smoke.mjs`-`07_env_rooms.mjs`): unmirrored envmaps (`167 vs 59`), FNV-1a cache + background refresh, dynamic shadow frustum + tabletop shadow catcher (`0.165 m^2`), `PCFShadowMap` radius, `scene.environmentIntensity`, `toneMapped:false` surface recolors, flattened floor overlays (`100%` shadow survival), WebXR `environmentRotation` (`[163,137,131]` across `0/90/180 deg`), pure-JS iOS-safe contact decal blur (`max step=3`), overhead `65.5 deg` key fallback on sparse phone scans, and idle `autoUpdate=false`.
---

## Update 13 (December 15, 2026) - Direct `AHa-3D 1.0 (GPT-6.3 Astra)` ScanNet++ Benchmark (`+11.90 dB / 360x Faster`), 20-Room `Pi3X` SfM Pareto Discovery (`140` Runs), & 3 Zero-API Physics Imports Verified

### What We Benchmarked, Imported & Verified
1. **Direct Held-Out ScanNet++ `9071e139d9` Comparison: `AHa-3D 1.0 (GPT-6.3 Astra)` vs. PhotoPlace (`scripts/run_aha3d_scannetpp_comparison.py`, `aha3d_vs_photoplace_9071e139d9.png`):**
   - Ran official `AHa-3D 1.0 Minimum Mode (gpt-6.3-astra)` on 24 strictly training DSLR views + exact metric poses + the oracle 55k ScanNet++ metric cloud, holding out the exact same 8 unseen DSLR cameras (`frame_0000..0056`).
   - AHa-3D built & verified a packed 28 MB Blender scene (`89` roots, `1,657` meshes, `41` materials, `7` lights, `98.4%` within 5 cm of oracle cloud) in **17.6 min (`1,054 s`)**, spending **119 LLM calls, 89 image inspections, and 14.27M input / 42.1k output tokens** (exhausting a full ChatGPT Plus quota on 1 room).
   - Held-out Cycles GPU (64 spp, RTX A5000): **`17.41 dB` PSNR / `0.6574` SSIM / `0.3048` LPIPS @ `7.22 s/f (0.14 FPS)`** vs. **PhotoPlace (Ours)**: **`29.31 dB (+11.90 dB)` / `0.9408 (+0.283)` / `0.0878 (3.47x lower LPIPS)`** in **1.76 min (10.0x faster, `$0` tokens)** and **`49.9 FPS` (`20.1 ms/f` = 360x faster live relighting on the exact same RTX A5000!)**.
2. **20-Room ScanNet++ `Pi3X` SfM Front-End Ablation (`140` Reconstructions, `scannetpp_scale20_sfm_with_pi3x.png`):**
   - Benchmarked `yyfz233/Pi3X` (`10v RGB`, `10v+ARKit`, `20v+ARKit`) against `MapAnything` and `Meta LoopMap` on the exact same 20 rooms:
   - **`Pi3X + ARKit (20v)` is the new overall Pareto Champion:** **`2.69 s`** (**3.17x faster** than LoopMap 20v `8.53 s`), **`#1 Raw Metric CD (15.4 cm`** vs. `21.3 cm` MapAnything / `65.6 cm` LoopMap), **`#1 Collision F1 (0.974`** vs. `0.948` / `0.938`), **`0.676` F1@5cm / `13.3 cm` Sim(3) CD**, and **22% lower VRAM (`11.6` vs. `14.8 GB`)**! Even unposed `Pi3X RGB (10v)` runs in **`1.03 s` (`9.6 GB`)**, slashing MapAnything RGB pose error 53.8% (`13.68° -> 6.32°`) and floor error 68.8% (`27.34 -> 8.52 cm`).
3. **3 Zero-API AHa-3D Physics Imports Implemented & Real-Data Ablated (`22/22` pytest + `runs/aha3d_imports_ablation_v1/summary.json`):**
   - **Auto 3D Window Portals (`window_portals.py`):** 4/4 real rooms localized in 6-48 ms CPU (found all 3 north-wall window bays on `9071e139d9` at exact `y=4.83m`) & auto-aims `window_mullions` sun emitters.
   - **3DGS Eq. 10 Surface De-Lighting (`appearance_solvers.py` -> `QwenMaterialEditor3DGS`):** Across 3 real ScanNet++ 3DGS rooms, cuts baked floor illumination variance **-24.2%** (`-32.4%` on `9071`), cuts highlight/shadow clipping **11.4x** (`0.80% -> 0.07%`), and keeps `0.000000` bit-exact revert.
   - **Closed-Form Linear Light-Power & Kelvin Solver (`fit_linear_light_powers`):** On 4 SyncLight Real DSLR rooms (15 held-out views), improves direct lightmaps by **+1.68 dB** (`26.61 -> 28.29 dB`, SSIM `0.9324 -> 0.9351`) in 253 ms CPU with zero neural weights.
   - Added `AHa-3D 1.0 (arXiv:2612.15487)` to Tab 6 (`Literature vs. Ours`), Tab 7 (`Paper Notes`), `docs/PAPER_WRITING_NOTES.md`, and **Rebuttal Q7**.

## Update 12 (December 15, 2026) - Apples-to-Apples Empty-Room ScanNet++ Relightable 3DGS View #0 Fix (`29.81 dB @ 50.5 FPS`), SIGGRAPH Visual Pipeline Figure (Real `9071e139d9` Intermediates), & Bias-Free 4-AFC Odd-One-Out Visual Turing Test (`120/120` Claude + Codex Trials, 4-Way `kappa=0.755`)

### What We Upgraded & Verified
1. **Pixel-Aligned Empty-Room ScanNet++ Relightable 3DGS Comparison (`scripts/render_apples_and_siggraph_intermediates.py` + `compose_relight3dgs_figures.py`):**
   - Fixed the camera-pose & CAD-object mismatch in `relight3dgs_4method_scannetpp_comparison.png`: PhotoPlace now renders the **exact held-out DSLR camera View #0** (`frame_0000.png`, zero foreign CAD objects!) for both NVS and Empty-Room Virtual-Lamp + `GI v3-M` relighting across all 6 columns.
   - Exact 8-view ScanNet++ Testbed A NVS: **`29.31 dB / 0.9408 SSIM`** on `9071e139d9` (View #0 `26.87 dB`) and **`30.31 dB / 0.9362 SSIM`** on `07ff1c45bb` (View #0 `30.53 dB`) -> mean **`29.81 dB`** (`+5.31 to +17.27 dB` over all 4 Relightable 3DGS baselines!) with empty-room local relighting at **`49.9-51.0 FPS`** (`19.6-20.1 ms`) and zero skybox ceiling bleed.
2. **True SIGGRAPH Visual Pipeline Figure with Real Intermediates (`siggraph_neural_rt_vs_gi_architecture.png`):**
   - Replaced the text-heavy 2-path block diagram with a clean, visual ACM TOG / SIGGRAPH Figure 2 built from **100% genuine real-scene intermediate buffers** on `9071e139d9`: sparse unposed views + 1:1 PBR CAD mesh -> metric 3D semantic twin, `DINOv2IntrinsicNet` roughness `r(x)`, `SV-HDR` probe, 3DGS `I_before` -> hybrid PBR+occlusion, `Shd_64^3` soft floor shadow, `Refl_Fresnel` hardwood reflection -> 1-bounce `I_direct` -> `L_ctrl` + `3.7M` BF16 `GI v3` -> additive `Delta_GI` -> hero `I_final` + `2.5x` contact zoom (`PhotoPlace-NeuralRT` cleanly deferred to Appendix caption as single-photo fallback).
3. **Bias-Free 4-AFC Odd-One-Out Visual Turing Test (`120/120` Stateless VLM Trials + Upgraded `site/human-eval/turing.html`):**
   - Built **60 strictly domain-matched, slot-balanced (`15A/15B/15C/15D`) 2x2 lineups** pairing 1 inserted room with 3 strictly different unmodified rooms from the exact same rendering/camera domain (exact **25.0% chance floor = 75.0% ideal Fooling Rate**, zero criterion bias!).
   - Evaluated independently on **`Claude Opus 5.5` (`60/60`)** and **`Codex GPT-6.1-sol` (`60/60`)**: **81.7% exact 4-slot agreement, 4-class Cohen's `kappa = 0.7554`** (`0.568 -> 0.755` jump!).
   - Headline discovery (**Section 8E**): Under side-by-side 4-AFC inspection, `ChatGPT Images 2.6` (both T1 & T2) drops to `10%` Claude / `0%` Codex fooling (`d'=2.45/2.98`, tying real-time `PhotoPlace` at `1/1,000th` the latency!) because Claude immediately catches `whole_room_ai_gloss` in **67% (`12/18`)** of detections. Even oracle-pose `Nano Banana 3` remains far below Turing pass (`30%` Claude / `10%` Codex, `p <= 0.0035`), isolating optical MTF / sensor-grain harmonization (`58%` CAD-vs-BG texture seam) as the crisp open frontier. Wired the exact same 60 2x2 grids as the default clickable mode in `site/human-eval/turing.html`!
---

## Update 11 (December 12, 2026) - VLM-Guided AR Impulse & Voronoi Shatter (`0.09-0.14 ms`), SIGGRAPH 2-Path Architecture Diagram, 5-Sub-Tab Results Refactor, 6 Graphics/Light-Transport Papers + PRIMA, & 75-Frame Blind Visual Turing Test (`150/150` Claude + Codex Trials)

### What We Built, Evaluated & Published
1. **Real-Time VLM-Guided AR Impulse, PRIMA Support Cascade & Voronoi Brittle Shatter (`src/photoplace/physics/scene_impulse.py`):**
   - Infers `{rigidity_class: anchored | movable_rigid | brittle_shatter, mass_kg, friction mu, restitution e, fracture_impulse_Ns}` via Qwen-VL (with semantic-metric fallback), builds **PRIMA-inspired `on_top_of` / `anchored_to` support edges**, shatters brittle ceramics/glass into **10 tumbling Voronoi shards** with bounded floor settling, activates `<0.1 ms` floor-slab hole inpainting, and supports 1-tap bit-exact reset.
   - Wired directly into Phone AR backend (`server.py`) & WebGL frontend (`Games -> Impulse`: 3D force-arrow aim, `10-100 N` slider, Strike/Next/Reset; `17/17` pytest PASS) + rendered **2 photorealistic zero-flicker 3DGRUT ScanNet++ videos** (`ar_impulse_cascade_9071e139d9_3dgrut.mp4` @ `0.14 ms` physics & `ar_impulse_direct_07ff1c45bb_3dgrut.mp4` @ `0.09 ms` physics, embedded in **Section 9H**).
2. **SIGGRAPH 2-Path Neural Light-Transport & Training Diagram (`siggraph_neural_rt_vs_gi_architecture.png`):**
   - Visually clarifies Path A (`3DGRUT` 1-bounce hardware RT -> `11-ch` additive `GI v3` residual trained on 452 whole-scene rooms) vs. Path B (standalone `12-ch + SH9 FiLM` `NeuralRT v3` trained on 1,240 Cycles pairs + SyncLight real calib) vs. per-scene 3D `(x,y,z,w)` radiance fields (*Neural Radiosity*, *NRC*, *Gaussian Light Transport*). Embedded in **Tab 2 (`Methodology`)**.
3. **5-Sub-Tab Results Refactor + 6 Missing SIGGRAPH Light-Transport / 3DGS-Physics Papers + PRIMA:**
   - Refactored `#tab-results` into 5 clean thematic sub-tabs (`Placement, Clutter & Turing`; `Relighting, GI v3 & 3DGS Baselines`; `Phone AR, Physics, Games & Impulse`; `3DGRUT, Materials & Editing`; `Scaling, SfM & Outdoor`) + `All Sections` toggle.
   - Audited & added *Neural Radiosity* (SIG'21), *NRC* (SIG'21), *Gaussian Light Transport* (SIG Asia'26), *RadiosityGS* (SIG Asia'25), *GS^3* / *RGB<->X* (SIG'24), *PhysGaussian* (CVPR'24) / *VR-GS* (SIG'24), and *PRIMA* (Xue et al., Dec'26) to Literature vs. Ours & Paper Notes.
4. **Literature-Grade 75-Frame Blind Visual Turing Test (`150/150` Trials on `Claude Opus 5.5` + `Codex GPT-6.1-sol` + Wired `human-eval/turing.html`):**
   - Neutral 50/50 stateless protocol (Karsch SIGGRAPH'11 + HYPE NeurIPS'19) on 15 unmodified room controls + 60 insertions (10 rooms x 6 methods), stripped to uniform `768 px` PNG (`photo.png`).
   - Strong inter-VLM agreement: **`88.0%` raw agreement, Cohen's `kappa = 0.568`, Spearman `rho = 0.811`, Pearson `r = 0.739`**.
   - Key honest discovery (**Section 8E**): No method reliably fools frontier VLMs (`AUROC 0.74-0.99`, while unmodified controls already trigger `33-40%` FPR!). PhotoPlace cuts PlaceIt3D's floating/unlit flaws (`0%` vs `20%` floating; lower Codex AUROC `0.880` vs `0.927`) and isolates the exact remaining 3DGS+CAD gap: `55%` CAD-vs-3DGS optical MTF seam (whereas GPT 2.6 / Qwen lower single-frame AUROC only via illegal whole-room AI re-styling!). Matching **50/50 Human Turing Test** wired live at `site/human-eval/turing.html`.
---

## Update 10 (December 12, 2026) - Full-320 `GI v3` 2D Scaling Law (`26.12 dB @ 186 FPS`), 16-Run 4-Method Relightable 3DGS Dual-Testbed Benchmark, ChatGPT Images 2.6 (`24/24`), Phone AR WebGL Photorealism Audit & Color-Coded Paper Notes

### Goal
Close both sides of the relighting literature (generative frontier/diffusion models AND physics-based Relightable 3DGS inverse rendering), eliminate all training-data caps by scaling `MultiBounceGIResidualHead` across ALL 320 full-res Infinigen rooms + 3 model capacities, visually audit live Phone AR WebGL photorealism at 60 FPS, and package a color-coded SIGGRAPH 2027 manuscript & rebuttal playbook.

### Key Quantitative Results
1. **Full-320-Room `GI v3` 2D Capacity x Data Scaling Law (452 Unique Rooms / 7,280 Pairs, 11-ch `mode_flag`, Multi-Scale Crop + EMA):**
   - **`GI v3-S` (`0.80M`, `5.37 ms` = `186.1 FPS`):** **#1 Overall 4-Split Mean PSNR = `26.12 dB` / `0.9129 SSIM`** (**`+2.37 dB` vs. 2.6B SyncLight `23.75 dB` at `153x` speed!**) and completely erases `v2`'s Real-DSLR dip (**`30.76 dB / 0.9626 SSIM / 0.0665 LPIPS`**, `+1.62 dB` over `v2` and `+0.0250 SSIM` over SyncLight!).
   - **`GI v3-M` (`3.72M + Global Attn`, `9.54 ms` = `104.8 FPS`):** **Overall Pareto Sweet Spot (`26.07 dB / 0.9181 SSIM`)** — wins **#1 BlenderKit (`27.21 dB / 0.9211 / 0.0764` — beats SyncLight on all 3 metrics!)**, **#1 Real LPIPS (`0.0659`)**, **#1 Arbitrary-Light LPIPS (`0.2259`)**, and beats SyncLight SSIM on Infinigen (`28.31 dB / 0.9382` vs. `0.9295`).
   - **`GI v3-L` (`8.36M + Global Attn`, `14.53 ms` = `68.8 FPS`):** Peaks on synthetic multi-bounce Cycles (**`28.38 dB / 0.9403 SSIM / 0.0839 LPIPS`** on Infinigen, `+3.62 dB` vs. `v1`; **`19.09 dB / 0.8534 SSIM`** on Arbitrary NEW Lights; **#1 mean4 SSIM `0.9183`**) while confirming mild Real-DSLR diminishing returns (`28.82 dB`).
2. **16-Run 4-Method Open-Source Relightable 3DGS Benchmark (Exact Author Code on RTX A5000 · Real ScanNet++ & Calibrated Mitsuba 3 IIF GT):**
   - **`R3DG` (ECCV'24):** `99.5 / 87.3 min` onboard, `22.5 / 19.3 GB` VRAM, `5.6 FPS`, ScanNet++ NVS `13.93 dB`, IIF Albedo `12.42 dB`, `envmap3` `12.13 dB`, Local Emitter `N/A`.
   - **`GI-GS` (ICLR'25):** `43.7 / 67.2 min` onboard, `5.8 / 6.5 GB`, `19.2 / 10.6 FPS`, best baseline NVS (`27.80` IIF / `24.50 dB` ScanNet++), IIF Albedo `13.83 dB`, severe skybox bleed on `envmap3` (`9.96 dB`), Local Emitter `N/A`.
   - **`SVG-IR` (CVPR'25):** `109.9 / 119.8 min` onboard, OOMs 24 GB at default `sample_num=64` on ScanNet++ & Kitchen (`16.0 / 20.1 GB` at `s=32`), `8.4 / 9.1 FPS`, ScanNet++ NVS `12.54 dB`, IIF Albedo `13.03 dB`, `envmap3` `11.06 dB`, Local Emitter `N/A`.
   - **`IRGS` (CVPR'25):** `83.2 / 114.9 min` onboard, `6.2 / 9.3 GB`, **`0.06 / 0.03 FPS` (`17.9-31.2 s/frame`!)**, ScanNet++ NVS `22.20 dB`, best baseline Albedo (`16.06 dB`) & `envmap3` (`13.30 dB`), Local Emitter `N/A`.
   - **`PhotoPlace` (Ours):** **`0.43 m` fast / `2.06 m` MCMC** (`25-260x` faster), **`29.87 dB` ScanNet++ NVS**, **`18.03 / 18.75 dB` Albedo**, **`17.58 dB / 0.5828 SSIM` `envmap3` GT (`+4.28 to +7.62 dB` over all 4 baselines!)**, and **`20.27 dB / 0.7586 SSIM` Local Interior Emitters (`18.60 dB` TV + `21.93 dB` Pendant @ `62.8 FPS` vs. `N/A`!)**, plus 1:1 CAD placement, collision physics & reversible Qwen editing. Also cited closed-code CVPR'26 `GHPT` & `SGS-Intrinsic`.
3. **Full ChatGPT Images 2.6 Evaluation (`24/24` Tasks) & 109-Pair Blind 2AFC Study:**
   - Track 1 (`57.4 s`, `0.0418` far-BG L1 — **`3.4x` worse drift than Nano Banana 3 `0.0123`, `55.7x` worse than PhotoPlace `0.00075`**); Track 2 (`38.8 s`, `0.0635` L1 — **`5.2x` worse than NB3, `84.6x` worse than PhotoPlace**, hallucinating a brand-new apartment on `5942004064`); MV (`61.0 s`, `0.0784` L1, `4:3` crop on `MV_02`); Sprint 6 (`0.1682` upper-wall shift = `2.3x` worse than NB3). Blind 2AFC expanded `89 -> 109` pairs; all 4 temporary `.zip` archives cleaned.
4. **Phone AR 60 FPS WebGL Photorealism Audit & Color-Coded Paper Writing Notes:**
   - Audited live Three.js WebGL compositing via headless Chromium CDP and fixed 4 CG-sticker flaws (`webapp/static/app.js`: auto-hiding `placementRing`, `256x256` Gaussian Contact-AO decal, roughness-aware IBL + key-to-fill rebalancing, `2048x2048` soft shadows — zero scene hardcoding).
   - Shipped color-coded **Paper Notes** tab (`#tab-paper-notes`) & `docs/PAPER_WRITING_NOTES.md` with 6 click-to-expand reviewer rebuttal cards.
---

## Update 9 (December 12, 2026) - Additive Neural Multi-Bounce GI Residual Head (`v1 -> v2`, `+3.78 ms`, `192.6 FPS`) & Unified 4-Split Calibrated GT Relighting Benchmark

### Goal
Close the deterministic-vs-generative multi-bounce gap without sacrificing exact 3D shadows or real-time AR speed by training our 0.80M additive residual GI head (`v1`: 72 SyncLight Real+BlenderKit rooms; `v2`: scaled with 38 balanced Infinigen rooms + 60 cluttered Blender 4.0 OptiX arbitrary-light rooms), and benchmark all 7 methods apples-to-apples across **4 calibrated held-out GT splits** (`Real DSLR 4 rooms`, `BlenderKit Cycles HDR 3 rooms`, `Infinigen Procedural 9 rooms`, and `Arbitrary NEW Virtual Lights 6 pairs`).

### Key Quantitative Results
1. **`MultiBounceGIResidualHead v2` (`0.80M` params, `5.19 ms` BF16 = `192.6 FPS` standalone; `29.7 ms` = `33.7 FPS` with 3D ray-marched shadows):**
   - **#1 Overall 4-Split Mean PSNR: `25.46 dB`** (beating 2.6B SyncLight's `23.75 dB` by **`+1.71 dB`** at **`158x` speed**!).
   - **BlenderKit Cycles HDR GT (`3` unseen rooms):** **`26.75 dB / 0.9176 SSIM / 0.0827 LPIPS`** — **beats SyncLight (`26.59 dB / 0.9033 / 0.0847`) on ALL THREE metrics simultaneously!**
   - **Arbitrary NEW Virtual Lights Cycles 6-Bounce GT (`6` held-out pairs: Window Sun + Dual Neon + New Virtual Corner Lamp):** Input `7.08 dB` -> 1-Bounce `14.03 dB` -> **`GI v2 = 19.65 dB / 0.8424 SSIM / 0.2297 LPIPS`** (**`+12.52 dB`** over SyncLight's `7.13 dB` identity collapse, **`+10.60 dB`** over DiffusionRenderer's `9.05 dB`!).
   - **Infinigen 9-Room Procedural GT (`54` pairs across all 5 room types):** Input `25.15 dB` -> 1-Bounce `22.11 dB` -> `GI v1` `24.76 dB` -> **`GI v2 = 26.28 dB / 0.9225 SSIM`** (using only 38/320 = 12% of Infinigen train rooms; within `0.007` SSIM of SyncLight's `0.9295`, beating 4xGPU GR3EN `20.71 dB / 0.6930` by **`+5.57 dB`** and DiffusionRenderer `10.68 dB / 0.4959` by **`+15.60 dB`**!).
   - **Real DSLR GT (`4` unseen rooms, `19` pairs):** `GI v1` achieves **`30.31 dB / 0.9638 SSIM` (#1 SSIM)**; `GI v2` achieves `29.14 dB / 0.9603 SSIM` (still beats SyncLight's `0.9376` SSIM by `+0.023`, transparently quantifying the real-vs-synthetic mix trade-off).
2. **Baseline Summary Across All 4 Splits (`runs/gt_relighting_benchmark_v1/unified_4split_gt_summary.json`):**
   - **SyncLight (NeurIPS'26, 2.6B SDXL, 800–844 ms):** `31.02` Real / `26.59` BK / `30.28` Infinigen / **`7.13` Arbitrary NEW Lights** (4-split mean `23.75 dB`).
   - **GR3EN (SIGGRAPH'26, 5B Wan2.2, 4xA5000 FSDP, 51.7–59.0 s/f):** `21.84` Real / `16.56` BK / `20.71` Infinigen (9/9 complete; 3-split mean `19.70 dB`).
   - **NVIDIA DiffusionRenderer (CVPR'25 SVD, 10.7–13.3 s/f):** `8.51` Real / `7.34` BK / `10.68` Infinigen / `9.05` Arbitrary NEW Lights (4-split mean `8.89 dB`).
---

## Update 8 (December 11, 2026) - 5-Way Generative Relighting Baselines (`SyncLight`, `DiffusionRenderer`, `GR3EN`), `NeuralRT v3 (+SyncLight)`, 8-Room Cross-Benchmark, Weather/Night 3DGRUT, `VLSplat-Lite` & Claude Phase 2 Closed

### Goal
Benchmark PhotoPlace's lighting axis head-to-head against SOTA generative relighting models (`SyncLight` NeurIPS'26, `DiffusionRenderer` CVPR'25, `GR3EN` SIGGRAPH'26; documenting `LightLab` closed weights), test SyncLight multi-light calibration on `PhotoPlace-NeuralRT`, evaluate zero-shot PhotoPlace on GR3EN & SyncLight real indoor rooms, ship deterministic Indoor Window Sunlight + Outdoor Rain/Night modes across 3DGRUT and Phone AR PWA, extract a lightweight `<30 ms` VLSplat-inspired 3D scene-graph heuristic, prepare the 24-task GPT Image 2.5 browser bundle, and close Claude Phase 2 code review (`X1-X37`).

### Key Quantitative Results
1. **5-Way Generative Relighting Benchmark (RTX A5000):**
   - **PhotoPlace 3DGRUT (Ours):** `+6.5-10.5 ms` deterministic relighting (`9-41.8 FPS`), 100% 3D-exact across 360-deg orbits, zero diffusion flicker, arbitrary virtual lights + weather + live 1:1 placement/physics.
   - **SyncLight (NeurIPS'26, 1-step SDXL LBM, 7.2 GB VRAM):** `810-822 ms/f` (`1.22 FPS`, `25.6 s/24f`). Strong on official calibrated lamp toggles (`real/test`: **31.08 dB / SSIM 0.9383**; `blenderkit/test`: **27.05 dB / SSIM 0.9166**), yet produces minimal relighting on arbitrary unseen windows/neon/outdoor scenes without pre-existing lamp fixtures.
   - **NVIDIA DiffusionRenderer (CVPR'25 SVD, 22 GB VRAM):** `118.3 s` inverse (5 G-buffers) + `54.6-59.2 s` forward = **`173-177 s / 16f` (`0.09 FPS` E2E)**; introduces painterly floor/grass texture smear.
   - **GR3EN (SIGGRAPH'26, Wan2.2-TI2V-5B via 4x A5000 FSDP):** **`341-343 s / 17f` (`0.05 FPS` on 4 GPUs!)** across all 4 clips (`indoor_9071_window_sun`, `indoor_9071_neon`, `outdoor_garden_night`, and official `eyeful_office1a`). Produces rich multi-bounce relighting on smooth handheld pans (`eyeful_office1a` & `outdoor_garden_night`), but collapses spatially on rapid 357-deg wide-baseline 3D orbits (`9071e139d9`).
2. **`PhotoPlace-NeuralRT v3 (+SyncLight)` Sim-to-Real Calibration (18 epochs, 22.9 min):**
   - Beats `v2` on every `Cycles v1 Clean` metric (`35.75 dB`, `Shd RMSE 0.0248`), achieves BEST `Cycles v2 Cluttered` Shadow RMSE (`0.0292`), slashes **unconstrained Real ScanNet++ Far-BG leakage -56.3%** (`0.03351 -> 0.01464`, p95 `0.1927 -> 0.1140`), and cuts held-out SyncLight real-camera leak **426x** (`0.00004`, `79.99 dB`), with minor trade-off of slightly softer real floor shadow strength (`0.0302 -> 0.0157`).
3. **8-Room Cross-Benchmark Generalization on GR3EN (Eyeful Tower 4) & SyncLight (Real DSLR 4):**
   - Zero-shot **7/8 collision-free** (`4/4` Eyeful Tower + `3/4` SyncLight DSLR; honestly rejecting close-up tabletop `synclight_scene16`), **`1.13 s`** mean MapAnything twin, **`21.9 ms`** `VLSplat-Lite` scene graph (`+3,758` thin-leg pts, `367` outliers pruned).
4. **Indoor Window Sunlight (`window_sun`), Outdoor Cloudy & Rain (`rain`) & Night (`night`, Sun Off):**
   - Live in both 3DGRUT (`+6.52-10.54 ms`, 2 new hover-to-play 72-frame MP4 reels) and Phone AR PWA (zero-GC preallocated 3D rain streaks/puddle ripples/sun shafts/patio lamps; 11 total atmosphere presets).
5. **`VLSplat-Lite` 3D Scene Graph (`24.4 ms`), GPT Image 2.5 Bundle & Claude Phase 2 Closed:**
   - 5-room MapAnything ScanNet++ ablation: **24.4 ms** mean CPU runtime, **229** outliers pruned, **901** thin-leg pts recovered, **15** floating furniture objects grounded; wired into `QwenMaterialEditor3DGS`.
   - Built identical 24-task **GPT Image 2.5** browser bundle (`runs/gpt_image_25_eval_bundle.zip`, `17.12 MB`).
   - Claude Phase 2 code review (`X1-X37`) officially closed; **57/57 Pytest + 4/4 Node + 5/5 strict JS checks PASS**.
---

## Update 7 (December 11, 2026) - Continuous Coverage-Driven Auto-Scan, 4-Game Scene-Aware AR Suite, Photorealistic 3DGRUT Gameplay Videos & Full Dashboard Synchronization

### Goal
Remove manual photo-clicking friction via hands-free continuous roaming, prove scene-aware physical interaction through 4 full AR mini-games running on real metric digital twins, render photorealistic zero-flicker NVIDIA 3DGRUT gameplay reels of all 4 games inside real ScanNet++ rooms, and harmonize every dashboard tab with inline hover-to-play videos throughout the main Results page.

### What We Built, Verified & Rendered
1. **Continuous Coverage-Driven Auto-Scan (`webapp/static/auto_scan.js`, `src/photoplace/webapp/server.py`):**
   - Users roam naturally with a calm HUD guidance compass instead of manually clicking 6-8 photos and waiting.
   - Scores every candidate frame for Laplacian sharpness, angular/positional baseline diversity, and panoramic coverage; automatically triggers Stage-1 digital twin unlock as soon as 6 diverse sharp views arrive (soft chime + 0-ms same-session Android Chrome WebXR lock).
   - Continues silently accumulating up to 16 farthest-point keyframes for non-destructive background twin refinements that preserve all user-pinned furniture and active toys! Verified via `tests/test_auto_scan.mjs` + `tests/test_xr_math.mjs`.
2. **4-Game Scene-Aware AR Suite (`src/photoplace/physics/ar_games.py`, `webapp/static/ar_games.js`):**
   - **Street RoboSoccer (`3v3` / `5v5`):** Automatically discovers the longest open floor corridor, installs 2 physical 3D goals inset inside open floor (0 back-net clipping), adapts `5v5` vs. `3v3` to open floor area (with crowding advisory on `5v5` toggle in tight rooms), and rewards furniture/wall ricochets (`BANK-SHOT GOAL!`) at `0.38-0.61 ms/tick` with `0` clipping!
   - **RoboKombat AR Duel (`1P vs. AI`, Best of 3):** Heavy kicks and Uppercuts launch knocked-back fighters into real room sofas/chairs/walls triggering elastic `WALL / FURNITURE SLAM! +12` rebounds, while intentional jumps vault onto real climbable furniture for `HIGH GROUND +4` (`0.09-0.11 ms/tick`, `0` wall pass-thru).
   - **Room Trick-Shot Mini-Golf:** 9-hole auto-course around real clutter with live 2-bounce 3D bank-shot aim laser preview, Qwen floor friction (`wood` vs. `carpet`), Loft Chip over low shoes/cables, and bonus stars (`0.05-0.28 ms/tick`).
   - **Floor-Is-Lava Furniture Parkour:** Cyclic rising lava tide floods ONLY real floor zones while real beds/sofas/tables (or fallback Safe Pads) act as safe high-ground above wall-bouncing Room Drones (`0.07-0.09 ms/tick`).
   - Verified with **41/41 pytest PASSED**, Node tests PASSED, and 2x2 real ScanNet++ verification proof (`ar_games_scene_aware_proof.png`).
3. **4 Photorealistic Zero-Flicker `3DGRUT` ScanNet++ Gameplay Videos (`scripts/render_ar_games_3dgrut_videos.py`):**
   - Rendered all 4 games inside real ScanNet++ digital twins on GPU with moving shadows, hardwood Fresnel reflections, and exact foreground chair/table occlusion: `ar_game_soccer_9071e139d9_3dgrut.mp4` (`BANK-SHOT GOAL!`), `ar_game_duel_07ff1c45bb_3dgrut.mp4` (`FURNITURE SLAM! +12` + `4x COMBO!`), `ar_game_golf_acd69a1746_3dgrut.mp4` (`BANK-SHOT HOLE IN ONE!`), and `ar_game_parkour_9071e139d9_3dgrut.mp4` (depth-aware glowing floor magma around café table/chair legs).
4. **Full Dashboard Harmonization & Inline Results Videos (`site/index.html`):**
   - Embedded all 17 hover-to-play zero-flicker videos directly alongside static figures across Results Sections `2`, `6`, `7`, `9A`, `9B`, `9D`, `9F`, and `9G` (strictly hover-only, zero autoplay) and synchronized Header, Overview KPIs, Methodology, Failure Cases (aligned Card 7 with unbiased Section 9E relocalizer metrics), Scrum Board counters/cards, Literature matrix, and Progress Log!
5. **Complete 10-Room + Multi-View + Sprint 6 Frontier Baselines (`Nano Banana 3`, `Codex gpt-6.1-sol`, `Claude Opus 5.5`, `Qwen-Image-Edit 20B`) & 89-Pair Blind 2AFC Study:**
   - Completed all **24/24 Nano Banana 3** AI Studio evaluations (**10/10 Track 1 Relight**: `39.2 s/img`, `0.01230` uniform far-BG L1, `0.00%` aspect error; **10/10 Track 2 E2E Place**: `37.1 s/img`, `0.01230` far-BG L1 — breaks 1:1 scale & product geometry without PhotoPlace's 3D pose; **2/2 Multi-View 3D Probe**: `83-138 s/view`, `0.01946` L1 & ~1.5 m chair shift on `9071e139d9`; **2/2 Sprint 6 Relight/Edit**: `28-38 s/img`, strongest single-frame 2D aesthetics yet `>10,000x` slower, non-reversible `0.047-0.073` upper-wall drift, and 0% 3D consistency), alongside full 12/12 isolated CLI evaluations for **Codex `gpt-6.1-sol`** (`53.6 s`, `0.00001` L1), **Claude Opus 5.5** (`240.5 s`, `0.00038` L1), and **Qwen-Image-Edit (20B)** (`514.6 s`, `0.13431` L1).
   - Expanded Blind 2AFC `human-eval/` from **69 -> 89 pairs** (82 static + 5 synchronized 3D orbit/toy videos + 2 attention checks) and published unified 10-way / 10-room / multi-view / Sprint 6 figures + honest closest-challenger & overall-winner commentary on the live dashboard!
---

## Update 6 (December 10, 2026) - Sprint 6+: 5-GPU Blackwell Scaling (41.8 FPS), 12-Room Editing Scale-Up, 20-Room Live Phone AR v9 Relocalizer, 8-Style 3D Atmosphere & 5-Scene Outdoor Mip-NeRF 360

### Goal
Scale our interactive digital-twin platform to full paper rigor across relighting, reversible material editing, 5-GPU hardware architecture scaling (up to Blackwell Gen-4 RT), true walk-around 6-DoF live Phone AR v9 with locked 1:1 metric scale & 2.5D climbing toy physics, deterministic 3D Atmosphere lighting moods, and all 5 official Mip-NeRF 360 outdoor scenes.

### What We Tested & Found
1. **5-GPU Hardware Architecture Scaling (Hopper H100 -> Ampere A5000 -> Ada L40S/6000 Ada -> Blackwell RTX PRO 6000 96 GB):**
   - Hardware RT core generation is the dominant bottleneck for hybrid 3DGRUT: **RTX PRO 6000 Blackwell (Gen-4 RT)** hits **411.7 FPS** Pure OptiX (7.65x H100's 53.8 FPS!), **41.8 FPS** interactive shadow-aware (3.8x H100, 2.2x A5000, 1.5x 6000 Ada), **30.0 FPS** glossy hardwood, **37.4 FPS** virtual-light relighting (+2.84 ms), **40.1 FPS** dynamic toy BVH (1.01 ms refit), and **0.79 s** warm 6-view MapAnything!
2. **12-Room ScanNet++ Clean MCMC Rebuild, Relighting & Qwen Live 3DGS Material Editing Scale-Up (12/12 Bit-Exact Revert!):**
   - Rebuilt all 12 ScanNet++ rooms with posed RGB-D/COLMAP init + `gsplat` MCMC + random-BG & flat-surfel regularization + floater pruning (~2.4 min/room): **18.70 -> 24.38 dB (+5.68 dB)** overall (local-3 **28.66 dB**, unseen cluster-9 **16.82 -> 22.95 dB, +6.13 dB**; SSIM 0.812, LPIPS 0.366), eliminating blank wall holes & mid-air floaters!
   - Re-benchmarked Virtual Light insertion and Qwen Live 3DGS Material Editing across **all 12 clean ScanNet++ rooms** on RTX A5000: mean Virtual Light overhead **+5.74 ms [5.72, 5.78]**, mean Qwen apply **2.76 ms [1.76, 4.45]**, **0.0 ms ongoing FPS penalty** (8.41 -> 8.75 FPS), and **100% (12/12) bit-exact 1-tap revert (`L1 = 0.000000`)**!
3. **Live Phone AR v9+ WebXR 6-DoF, Free-Tier Persistent Domain, Relocalizer & Security Hardening (See `docs/PHONE_AR_STATUS.md`):**
   - Deployed persistent `$0.00/mo` Free-Tier Cloudflare Workers + KV + SQLite Durable Object relay (`https://photoplace-ar.mvp18.workers.dev`) and added **Android Chrome WebXR 6-DoF tracking + pose-conditioned MapAnything scanning** (`W1`, 0-ms same-session lock + 4-DoF medoid consensus across sessions) with automatic `getUserMedia` + 60 Hz gyro + server RootSIFT/AP3P fallback (**29/36 correct, 0/36 wrong-accepts, 6.1 cm / 1.27 deg median** on Hilton 36-query sweep; unbiased 480-query angle-binned benchmark across 20 ScanNet++ rooms with explicit wrong-accept rates!).
   - Fixed exact 3D height-aware OBB interior collision (both drag & REST), tabletop headroom checks (0% wall false-firing), 3-state unobserved-space toy blocking, per-connection isolated physics worlds, atomic persisted `scan_manifest.json` origin & pins, token auth & authenticated keyframe routes (no public `/live_scans` mount), vendored Three.js, GZip, and unified `recomputeSceneLighting()`!
4. **8 Deterministic Zero-Diffusion 3D Atmosphere & Cinema Lighting Styles (`3DGRUT` + Phone AR v9 Studio):**
   - Built 8 video-call-inspired 3D lighting themes (`Natural`, `Neon Cyberpunk`, `Mexico Cinema`, `Golden Summer`, `Cozy Autumn`, `Nordic Winter`, `70s Vintage Film`, `Midnight Noir`) coupling 3D shadowed lights + color-temperature grading + roughness modulation in **+6.80 ms** mean overhead on RTX A5000 (+0.00 ms bit-exact Natural) with 100% 3D multi-view consistency!
5. **Complete 5-Scene Official Mip-NeRF 360 Outdoor Generalization (`garden`, `bicycle`, `stump`, `flowers`, `treehill`):**
   - Sparse 8-view unposed Outdoor Mode reconstructs all 5 scenes in **1.62 s** mean: the 4 structured outdoor scenes (`garden` 4.1 cm, `treehill` 6.3 cm, `bicycle` 12.6 cm, `stump` 16.0 cm) reach **0.49-0.62 F1@10cm**, while dense unstructured botanical petals (`flowers`: 55.7 cm ATE, 0.047 F1, 1.95x scale drift) honestly expose the sparse unposed outdoor boundary! Plus real-time Sun-Angle / Golden Hour / Dusk Patio Lamp relighting and Qwen courtyard editing on `garden`!
---

## Update 5 (December 10, 2026) - Sprint 5 & Large-Scale Multi-Dataset Scale-Up: 126-Room PlaceIt3D, 20-Room LoopMap SfM Ablation, 12-Room 3DGRUT Scale-Up, Zero-Flicker C++ Fix, 8-Way SOTA & 10-Room 2AFC Study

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

## Update 4 (December 10, 2026) - Sprint 4: Tight-Clutter Multi-Room Stress Tests, Live Phone AR PWA + 3-Engine Physics Benchmark, & Dynamic Articulated Toy in 3DGRUT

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

## Update 3 (December 10, 2026) - Sprint 3: Official PlaceIt3D Head-to-Head, Reason2Relight-Lite (Qwen 7B & 30B), PhotoPlace-AnySplat (+18% RT), Glossy Reflections & ARKitScenes Val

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

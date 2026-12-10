# 正式融合升版与三端交付放行指令书 · 空间 1 Wave 1B（`L5@v02` A/B 双方向融合正式模型）

- **签发状态**：V1 跑测双线（模型侧 `M-P` + 软特效侧 `F / SFX-3`）工程终态 **`L4_RESULT: PASS`** 均已签发，不可变 **`L5@v02` A/B 双方向融合手册** 已同步定型，**正式批准合入主干并执行三端封盘交付**！
- **定型双路径**：
  - 模型主树：`sv-models/商品模型/hero-r3-wave1B/X/V1/L5@v02/正式交付/`
  - 软特效主树：`sv-softfx/sfx3-hero-r3/X/V1/L5@v02/正式交付/`
- **封盘收口五步次序**：
  1. **Step 1 · 终态 L4 与 `L5@v02` 手册入 Base 解锁 CI**：建独立 `design/hero-r3-wave1B-v02-fusion-docs` 分支，将本包内两份终态 `L4_REVIEW_*_V1_FINAL.md`、两份不可变 `L5_*_v02_AB融合手册.md` 与本放行单原字未改合入 `main` 并同步 Google Drive（永久保留 `L5@v01/` 不动）。
  2. **Step 2 · 配额台账记账（`gov/` 分支）**：向 `quota/LEDGER.md` 追加 V1 跑测实际消耗（均未超 Standard 封顶）：
     - `ag/hero-r3-wave1B-tumbler-v1 | B | B-r3 (hero-r3-wave1B V1)`：`~0.85% / 8 步`（AB 共享周池累计约 `~9.60% / 30%`，剩余可用 **`>= 20.40%`**）；
     - `ag/hero-r3-wave1B-tumbler-v1 | F | F-softfx (sfx3-hero-r3 V1)`：`~0.60% / 6 步`（F 软特效独立周池累计约 `~3.45% / 12%`，剩余可用 **`> 8.55%`**）。
  3. **Step 3 · 1 处元数据升格与 `FINAL.md` 封盘（`ag/hero-r3-wave1B-tumbler-v1`）**：
     - 变基对齐上述 `main`；**保持已验通的 3 份 `.glb` 二进制（`SHA-256`）原封不动无需重烘**；
     - 仅将 `web/public/sv-driver/fx/model/profiles/prod-scene-tumbler-v01.json`、`MODEL_MANIFEST.json` 及 `web/public/sv-driver/fx/REGISTRY.json` 中 `prod_scene_tumbler_v01` 对应条目的 `l5_version` 由 `"L5@v01"` 升格为 **`"L5@v02"`**；
     - 复跑 `scripts/model_gate.py`、`STRICT_HEX=1 check_gates.sh` 核验全绿与零 `_trial/` 残留；签发 `delivery/ag-hero-r3-wave1B-tumbler-v1/FINAL.md`（指向 `L5@v02`），过 `delivery_final.py check`（`EXIT=0`）并合入 `main`。
  4. **Step 4 · Cloudflare R2 双前缀覆盖与 Custom Purge**：上传 3 份 `prod_scene_tumbler_v01*.glb` 与更新后的 `MODEL_MANIFEST.json` 覆盖 `sv-model/product/p4-01/...` 与 `product/prod_scene_tumbler_v01*`，随后按 `R2_PURGE_URLS.txt` 在 Cloudflare 控制台执行精确 **Custom Purge**。
  5. **Step 5 · 真机最终抽检（`17 §5 T05`）**：在 iOS Safari / Android Chrome 真机复核 `State A`（4800K 外壁流线）、`State B`（内壁 4 档刻度）与 `State A+B`（半剖融合）及减动效 `0ms` 切换。

---

## 可直接复制发给 Antigravity 的融合封盘口令

```markdown
【空间 1 · Wave 1B V1 终审通过（L4_RESULT: PASS）· 正式合入 L5@v02 A/B 双方向融合模型放行指令】

V1 跑测（`ag/hero-r3-wave1B-tumbler-v1`）双侧（M-P + SFX-3）复核全绿通过，Gemini 已正式签发终态 `L4_RESULT: PASS` 与不可变 `L5@v02` A/B 双方向融合手册。请按以下收口步骤直接转正封盘：

1. 文档入 Base：建独立 `design/hero-r3-wave1B-v02-fusion-docs` 分支，将交付包 `Wave1B_V1_L4_PASS_and_L5v02_AB_Fusion_pack.zip` 内的终态 L4 复核单、不可变 `L5@v02` 双手册与放行指令原字未改落盘合入 `main` 并同步 Google Drive（永久保留 `L5@v01/` 零改动）。
2. 纯元数据升格（3 份已验通 `.glb` 零重烘、SHA-256 保持不变）：
   - 在 `ag/hero-r3-wave1B-tumbler-v1` 变基对齐 `main` 后，仅将 `web/public/sv-driver/fx/model/profiles/prod-scene-tumbler-v01.json`、`MODEL_MANIFEST.json` 与 `web/public/sv-driver/fx/REGISTRY.json` 中 `prod_scene_tumbler_v01` 的 `l5_version` 由 `"L5@v01"` 升格为 `"L5@v02"`；
   - 保持 `prod_scene_choco_v01` 与 `scene-bundle-hero-r3.slot.json`（`RESERVED_SLOT_3`）零字节漂移。
3. 封盘与清缓存：复跑 `model_gate.py` 与 `STRICT_HEX=1 check_gates.sh` 确认 `EXIT=0` 且零 `_trial/`，签发 `delivery/ag-hero-r3-wave1B-tumbler-v1/FINAL.md` 并过 `delivery_final.py check`，产出三端交付包与 `R2_PURGE_URLS.txt` 覆盖 R2 双前缀并执行 Cloudflare Custom Purge；最后由 `gov/` 分支登记 `quota/LEDGER.md`（B-r3 V1 ~0.85% / F-softfx V1 ~0.60%）。
```

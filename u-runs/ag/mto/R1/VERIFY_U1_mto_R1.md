# VERIFY_U1_mto_R1.md（`U1-mto-R1` · `ag-u/mto-U1` U2 实跑验收总报告）

- **SHEET_ID：** `U1-mto-R1`（`ROUNDS.md`：`APPROVED_OPEN`）
- **锚定手稿：** `sv-model/mto/L5/v02/L5_mto_ecosystem_v02_手册.md`（`L5@v02`）
- **沙箱分支：** `ag-u/mto-U1`（严格仅写 `u-runs/ag/mto/R1/`、`learning/antigravity/`、`track/TRACK_mto_U1_R1_D6_hidpi.md`；主干 `web/`、`assets/`、`public/sv-bundle/`、`protected-data.json`、`checkout*`、`workers/mto/` 零触碰）
- **额度决算（`scripts/u_quota.py check-runs`）：** 方向池已用 **`498,000 / 750,000`**（`≤ 605,000` 排期上限），复核/追加池 `0`，**`POOL_SUBMIT_RESERVE 50,000` 零挪用** → `OK: u-quota passed`
- **三端实体交付包（交付红线 #5）：** `u-runs/ag/mto/R1/handoff/mto_u1_r1_deployable_handoff.zip`（`80,338 B` · SHA-256 `97c647e21ac4...`），内含全部可直接上传部署的自包含 `.glb` + `MODEL_MANIFEST.json` + 全局驱动 `web/public/sv-driver/MtoGlobalDriver.js` + `components/sv-driver/` + 校准样式/脚本 + `locales_en_patch_mto.json` + `hidpi_real_gpu_verify_mto.html` + `INCREMENT_MANIFEST.md` + `CHECKSUMS_SHA256.txt`；已同步备份至 Google Drive（**`DRIVE_SYNCED: yes`**）。

---

## 一、D1–D8 逐方向验收汇总（8/8 `有结论·正向`）

| 方向 | 档位 / 消耗 | 结果 | 关键实体产出与实测证据 |
|---|---|---|---|
| **D1** | S · `34k / 40k` | **有结论·正向** | `D1/dna_d1_calibrated.css`（`--sv-sage-tint: #EDF3EC` `13.89:1` AAA / `5.12:1` AA）、`D1/sv-core_d1_hk_default.js`（对齐 `10_v2.0` v3.5：**默认市场 `hk` + US 英文文案口径**）、`D1/locales_en_patch_mto.json`（不覆盖 `en.json`）、`D1/d1_brand_market_audit.json`（5 词 `SpaceVanta/Space Vanta/Bundle/MTO/Scene` `translate="no" class="notranslate"` + `paths_check` PASS） |
| **D2** | M · `62k / 75k` | **有结论·正向** | `D2/web/public/sv-driver/MtoGlobalDriver.js`（`ζ=1.0` 临界阻尼 + 3000ms 静默回退 + 禁 `r2.dev`）+ `D2/web/components/sv-driver/sv-driver-mto.{html,css}`；**彻底剥离 `mto-geometry.js`**，`public/sv-bundle/` 零触碰 |
| **D3** | L · `124k / 150k` | **有结论·正向** | `D3/SV_MOTHER_MTO_v01.glb`（`0 tris / 0 mats`）+ 5 款 `SV_MTO_SKU_01..05_v01` 真 `LOD0>LOD1>LOD2`（共 16 份 `.glb`）+ `D3/MODEL_MANIFEST.json`（R2 `https://assets.spacevanta.com/m/mto/`，零 `r2.dev`）；三层闸 A/B/C 全绿 |
| **D4** | M · `62k / 75k` | **有结论·正向** | **实机探针核验全部 `LINKED` 线上 Worker 真实连通**（`mto-status` `MTO-WORKER-014` `/health` 200 & `/mto/status` 404、`shipping-intelligence` `/geo`+`/markets`+`/deadline` 200、`market-festival` `/market/active?market=hk` 200、`bundle` `/bundle/offer?count=2` 200；R2 `assets.spacevanta.com` 连通 404 待上传）；严守 `mto-model` `DEFERRED`、`workers/mto/`、`protected-data.json` 与 `checkout*` 零触碰（`D4/d4_mto_status_integration_report.json`） |
| **D5** | S · `31k / 40k` | **有结论·正向** | `D5/smartModelMtoG0Contract.mjs` + `D5/d5_smart_model_report.json`（G-0 `90px` 虚线圈 + 9 条只读事件对接 `design/smart-model/SMART_MODEL_REGISTRY.md`，零 LLM、零交易 Fact） |
| **D6** | M · `64k / 75k` | **有结论·正向** | 三合体精雕定型：`SV_MP_MTO_BLOCK_v01` **`668 → 436 → 308 tris`（`≤ 800 tris` 守 60fps）**、`PRISM` `876 → 444 → 228 tris`、`FOLIO` **`232 → 176 → 108 tris`**（均 4 材质槽，`D6/MODEL_MANIFEST.json`）；交付一键物理 GPU 200% 验真页 `D6/hidpi_real_gpu_verify_mto.html` + 窄范围 Cursor 交接单 `track/TRACK_mto_U1_R1_D6_hidpi.md`（`STATUS: HANDOVER`） |
| **D7** | M · `61k / 75k` | **有结论·正向** | `D7/sv-mto-template-refinement.css` + `D7/d7_cold_template_report.json`（Desktop 3 行 SEO、Mobile `375px ≤ 2` 行 + D1、`CLS=0`、Cold `S0` `0 WebGL · 0 GLB`、`ΔE ≤ 2`）+ 实体交接 zip `handoff/mto_u1_r1_deployable_handoff.zip` |
| **D8** | M · `60k / 75k` | **有结论·正向** | `D8/d8_material_dispose_season_report.json`（全生态 `≤ 4` 共享 PBR 槽 `≪ 12`、`FOLIO 232→176→108` 精确口径一致、`V-P6` 5 轮 `dispose()` 漂移 `0`、E2 换季单实例） |

---

## 二、三层技术闸 A / B / C 实测汇总（25/25 `.glb` 全绿）
- **闸 A（`scripts/model_gate.py`）**：25/25 PASS（`≤ 90MB`、`in_repo: true`、`MODEL_MANIFEST.json` 校验通过、零 `r2.dev`）。
- **闸 B（glTF 2.0 二进制结构）**：25/25 PASS（`asset.version = 2.0`、零外部 URI、`LOD0 > LOD1 > LOD2` 严格递减）。
- **闸 C（Chrome WebGL2 `three.js GLTFLoader` + `useGLTF` 双引擎实载）**：25/25 PASS，`pureBlackPct = 0.00%`（完整逐文件实测表见 `u-runs/ag/mto/R1/GATE_C_U1_R1.json`）。

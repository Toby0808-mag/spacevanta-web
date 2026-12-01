# bundle-B-L3r2-v01.review.md（Gemini 复核单 · Bundle B 代总立项）

- **REQUEST_ID**: bundle-B-L3r2-v01
- **TYPE**: B_GEN_INITIATION (CLASS: PRECISION · ASSET: Bundle · 打回 L3r2-A 进 L3r2-B + V1/P1/P2)
- **REVIEWED_BY**: Gemini
- **REVIEWED_AT**: 2026-12-01
- **REQUEST_SHA256**: 7884d1b86bb99d2bca25318191d1c13cc6161242c18fd983d33064182e78dca0
- **QUOTA_DECLARED**: 2.4% (10,080,000 token / $30.24 / 16 步；超 Standard +0.4%；AB 池余 27.60%)
- **VERDICT**: PASS_WITH_CONSTRAINTS（已获用户 2026-12-01 批准按「唯一母模型三态架构 + V1 四轨跑测」执行）

## 一、复核裁决与核心批准约束
1. **总包干封顶（严禁叠加计费）**：核定 `2.4%`（`10,080,000 token` / `16 步`）为 B 代重建 + `V1 (2.52M) + P1 (3.36M) + P2 (2.10M)` 的唯一总上限，子单配额全部包含于总盘内，不得叠加申请或挪用提交保留池；同意 `+0.4%` 超 Standard 豁免。
2. **唯一母模型三态架构（用户终定架构）**：
   - `Bundle_MOTHER.glb` 严守 §0 冻结面（`0 tris / 0 mats / 0 shadows`，显式导出 `anchor_A / anchor_B / anchor_C`，`A->B->C->A`，`anchorBRotor: false`）。
   - **唯一实体母模型**：集中全部精雕预算重建唯一单层净空 `Child_Tray_B.glb`（`LOD0` 供独立母页 `/bundles`，单层物理 6 格 `80x86x28.5mm`，`safetyMargin = 2.0mm`，`bbox.min.y === 0`，四角 45° 斜接闭合，共享 PBR 材质槽 `<= 12`，单文件 `<= 300MB`）。
   - **活跃子模型 = 母模型降级**：严禁另建独立子模型几何；直接加载同一 `Child_Tray_B` 的 `LOD1` 轻量化档 + `BundleDriver` `viewMode="scene_hybrid"` 权限裁剪（只降面数/阴影开销与交互权限，不降材质 DNA 与单层零穿模标准）。
   - **沉睡子模型 = 2D 精密复刻映射图**：由 `Child_Tray_B` `LOD0` 在同源 4000–4200K 光棚下离线批渲染生成无白边 RGBA WebP 精密复刻图（贴合 84:16 深金属侧栏，覆盖 4 大主力 Scene 与热敏换季组合；S0 严守 `0 WebGL · 0 GLB`）。
3. **强制先后执行序**：必须先完成 Step 1 清零 A 代双层烘焙假块与重叠内衬、建立 B 代单层净空基座并过初步流形检查，再基于该净空基座并行推进 `P1 / V1 / P2`（修正子单中旧 `BASE_ASSET: sv-models/bundle/L5@v02` 的基线漂移）。
4. **双轨业务展示与零压货闭环对齐**：同步承接 `Scene x Bundle` 交融展示（`/routines/*` 与首页 84:16 侧栏，含 48h 仓内激光轻定制锚点与第 6 格动态增益槽）及独立 Bundle 展示（`/bundles`，45 SKU 共享池、`crossPoolLimit = 2`、`What Arrives at Your Door` 双态覆标透视、G-0 只读质检编号条 `llmCallsCount === 0`）。
5. **红线与门禁**：严守 `PALETTE v1.2.1`（`W/C >= 1.60`、食物区零蓝光、组件零裸 hex、深金属叠 `#1D6BFF` + `#E5FFFF`、`pureBlackPct = 0.00%`）、`D-09: Trust -> Motivate -> Remember`、默认市场与本地币种支付底线、`BRAND_TERMS` `translate="no" class="notranslate"`、`checkout*` 与 `protected-data.json` 零触碰、禁 `r2.dev`、守 KV 五禁，完工必过三层技术闸 A/B/C 与双端实机零穿模验真。

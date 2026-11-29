# U2_SUMMARY_R1.md（U1-bundle-R1 沙箱探索汇总与 U3 逐项审批包）

- **方向单**：`U1-bundle-R1`（方案 1 双合体 · R1 · 锚定 `L5@v02`）
- **沙箱分支**：`ag-u/bundle-U1`（严格隔离：零触碰 `web/`、`assets/3d/`、`design/`、`L5/v02/`、`checkout*`、`protected-data.json`）
- **基线回退锚点**：Git `main@8b15969` / tag `backup/bundle-L5v02-B0`；Drive `sv-model/bundle/_BACKUP_PRE_U1_L5v02/` + `sv-model/bundle/antigravity/U/R1/pre-run-sources/U1-bundle-R1_pre_run_sources.zip`（SHA-256 `15f6cfba...`）

## 一、1M 四池 Token 决算（已过 `scripts/u_quota.py check-runs` & `round-close`）

| 池名称 | 核定额度 | R1 实耗 | 剩余缓冲 | 状态 |
|---|---:|---:|---:|---|
| `POOL_OVERHEAD` | 50,000 | — | 50,000 | 正常 |
| `POOL_DIRECTIONS` | 750,000 | **522,000**（D9 真实路由复跑后；首轮 372,000） | 228,000 | PASS（占方向池 69.6%，零超单方向上限） |
| `POOL_FOLLOWUP` | 150,000 | **0** | 150,000（预留 20k 可选给 D6 真机 GPU 接管） | PASS |
| `POOL_SUBMIT_RESERVE` | 50,000 | **0（严禁挪用）** | 50,000 | LOCKED |
| **合计（1M 总盘）** | **1,000,000** | **522,000** | **478,000** | **非空转（9/9 有结论·全正向；D9 = LIVE_PASS）** |

## 二、D1–D8 逐方向成果与 U3 审批清单

| 方向 ID | 类别 / 档位 | 上限 | 实耗 | 结论 | 核心量化结果 | 建议审批口令 |
|---|---|---:|---:|---|---|---|
| **D1** | 缺陷 · S | 40,000 | 24,000 | `有结论·正向` | `Bundle_MOTHER_D1.glb`（732 B / 0 三角 / 0 材质 / 0 阴影 / 0 Rotor）显式导出 `anchor_A/B/C`，与 `motherRig.js` 坐标 100% 匹配 | `批准 U3-D1` |
| **D2** | 缺陷 · M | 75,000 | 48,000 | `有结论·正向` | 剥离 `34,079 B` `bundle-geometry.js`，纯 GLB 薄壳仅 `7,572 B`（`-88.6%`），`dispose()` 内存差 `0`，404/超300MB/损坏/`?sv_3d=off` 全走 V-P5 | `批准 U3-D2` |
| **D3** | 功能 · L | 150,000 | 72,000 | `有结论·正向` | `bayAutoMountAdapter.mjs` 通过 9 款现役 + 2 款超大偏心/悬空异形 GLB（11/11），`min.y=0.0000mm`、居中 `0.0mm`、零穿模、`clip_slot_swap` 300ms 零穿底 | `批准 U3-D3` |
| **D4** | 功能 · M | 75,000 | 46,000 | `有结论·正向` | Workers Assets / R2 / KV 指针三后端 **0 行调用层改码** 热切换（9–34ms），超时/503/断网直退 V-P5，KV 五禁 6/6 抛出拦截 | `批准 U3-D4` |
| **D5** | 功能 · S | 40,000 | 26,000 | `有结论·正向` | 严守智能模型协议 v2.0（零 LLM、零化身、零 fact），`focus_bay/focus_sv/toggle_lid` 契约全通，非法键 3/3 拦截，375px 右缘零裁切，`?sv_agent=off` 无痕折叠 | `批准 U3-D5` |
| **D6** | 展示 · M | 75,000 | 58,000 | `有结论·正向` | `MV-02` 轻量化临界阻尼母本嫁接 `MV-01` 三处精雕（`1,560 tris ≤ 1,700` / `120.7 KB` / 16 段圆柱 200% 无折棱 / DPR 3x MSAA 尖峰 `0.1187% < 0.25%`）；**另附硬件边界说明与真机验真 HTML + Cursor 窄范围 TRACK** | `批准 U3-D6`（建议真机高 DPI 目视签收后合入） |
| **D7** | 展示 · M | 75,000 | 44,000 | `有结论·正向` | Cold P2 6 张校准 WebP 总体积 `156.5 KB → 25.2 KB`（`-83.9%`），`S0 → S3` `max ΔE2000 = 0.261 ≤ 2.0`，`S0` 严守 0 WebGL / 375px 零横滚 / D-09 顺序 | `批准 U3-D7` |
| **D8** | 优化 · M | 75,000 | 54,000 | `有结论·正向` | 材质槽 `37 → 12`（`-67.6%`），GPU Draw Calls `185 → 55`（`-70.3%`），体积降至 `108.1 KB`（`-30.2%` vs B0），E2 季节换缝仅改 1 槽、E0 光芯零污染、视觉与 D6 像素级一致 | `批准 U3-D8` |

## 三、需用户特别关注的两项透明披露
1. **D6 真实高 DPI 物理 GPU 屏边界**：云端 Linux VM 无 `/dev/dri` 物理显卡，所有浏览器验真（含 DPR 2x `1600×1200` 与 DPR 3x `2400×1800` MSAA 8 帧防闪烁压测）均在 SwiftShader 软渲染下完成。我们已交付：
   - 一键零配置本地真机验真页：`u-runs/ag/bundle/R1/D6/hidpi_real_device_verify.html`（打开即显示真实 `UNMASKED_RENDERER_WEBGL` 并跑 8 帧防闪烁测试）；
   - 按总协议 v3.0 准备的窄范围 `track/TRACK_bundle_U1_R1_D6_hidpi.md`（`STATUS: HANDOVER`，仅授权 Cursor 在本地物理 GPU 机上写入 `u-runs/cu/bundle/R1/D6_hidpi_gpu/`，预算 `≤ 20k` 走 `POOL_FOLLOWUP`）。
2. **Drive 原版方向单 D2 行格式失真说明**：Google Docs 原件第 28 行因管道符被解析为 Markdown 表格分隔符 `|---|---|---|---|---|bundle-geometry.js...`，已在 `u-runs/ag/bundle/R1/U1_bundle_方向单.md` 按 §二表格原意恢复为 `DIR|D2|缺陷|ag|M|75000|...`，确保 `u_quota.py check-sheet` 与 `check-runs` 严格按 8 条方向 `605,000 ≤ 750,000` 核算。

## 四、D9 增补轮（方向单 v2 · D1–D9 合计 680k ≤ 750k · `check-sheet` OK · `check-runs` OK 522,000）

### 4.1 各方向本轮增量与累计 TOKENS
| 方向 | 累计 TOKENS | 本轮增量要点 |
|---|---:|---|
| D1 | 36,000 | BRAND_TERMS `translate="no"` 巡检：默认市场 `us` PASS；渲染 8 处中 7 处未保护 → 5 处静态位补丁 `staged/patches/D1_brand_notranslate.patch`（`git apply --check` OK），剩 hero-bridge 2 处属设置默认值，需 L5 裁定（CR R4） |
| D2 | 52,000 | 保留既有 `public/sv-bundle/` 专属驱动路径不动（只读核对） |
| D3 | 98,000 | 2 款异形占位 GLB 移入 `_trial/D3/`（L4 PASS 后清理） |
| D4 | 60,000 | R2 `assets.spacevanta.com/m/bundle/*` 实测 31 键：1×200（旧版 lod0 Child_Tray，46,416 B ≠ 主干 154,996 B）、30×404；r2.dev 0 命中 → 需用户按 MODEL_MANIFEST 上传（CR R3） |
| D5 | 32,000 | 契约条目草案 `staged/design/smart-model/D5_entry_for_smart_model_registry.draft.md`（受保护基名规避，由 Gemini 经 design/ 落 SMART_MODEL_REGISTRY） |
| D6 | 64,000 | accessor 包围盒修正后 sha：lod0 `0d694000…`（122,004 B）、lod1/2 `06664ad2…`（116,044 B）；**高 DPI 真机 70° 验真仍待签收**（非 SwiftShader 证据尚缺） |
| D7 | 47,000 | 三层闸复核（无新资产） |
| D8 | 63,000 | 材质 12 / draw calls 27（Gate C 实测）；修正后 sha：lod0 `5162969e…`（108,804 B）、lod1/2 `af7e8e3d…`（101,636 B） |
| D9 | 70,000 | **LIVE_PASS**：已对齐 `contracts/ENDPOINTS.md` v3.5 真实路由，4 条 GET 全 200，3 组实时套装 × 6 格 `bay_1..6` 真实数据挂载全绿（见 4.2） |

> 注：首轮表二中 D6 `120.7 KB` / D8 `108.1 KB` 为包围盒修正前体积，修正仅改 JSON 块（BIN 字节一致），以上为现值；旧 sha 以 `*_before_bounds_fix` 保留在 `D6_asset.json` / `D8_asset.json`。

### 4.2 D9 bundle Worker 实机连通（已对齐 `contracts/ENDPOINTS.md` v3.5 · 只读 GET，未改 Worker）
- 真实公共路由全部 **HTTP 200**（`Origin: https://spacevanta.com`）：`/` p50 53.1 ms、`bundle/pool?count=6` p50 1007.5 ms（3 组实时套装 × 6 商品 = 18 款真实商品）、`bundle/offer?count=6` p50 38.0 ms（`SV-01-B1-3/4/6`）、`bundle/featured` p50 1168.0 ms、`bundle/set` p50 985.5 ms。
- 驱动 `D9/bundleWorkerBayFeed.mjs`（`SpaceVanta.api.get` 键名取址、无 SKU 字面量、永不抛错）：3 组实时套装全部 **`live_6_of_6`** 挂载 `bay_1..6`、`min.y = 0.00000`；非生产源 CORS 拦截、>3s（3001 ms 中止）、503、畸形 200、未配置全部静默降级 `degraded_vp5`，零白屏/零 undefined/零 "· ·"。
- 集成发现（如实记录）：① Worker 商品项暂不含 `glb`/`mProtoId`，3D 挂载按 `MODEL_MANIFEST.json` 动态映射；② 新版 `sv-core.js` 未挂 `SV.config.modelsBase`，驱动已兼容从 `[data-sv-dna]` 回读。
- `change/CR-bundle-U1R1-D9-endpoints.md`：R1/R2 已解决；R3（R2 上传）/ R4（hero-bridge 品牌词 + 默认市场 `hk` vs `us`）/ R5（上述两项集成信息）仍待确认。

### 4.3 三层技术闸（每目录 MODEL_MANIFEST.json）
| 闸 | 结果 | 证据 |
|---|---|---|
| A `model_gate.py`（镜像临时仓 40 GLB） | OK EXIT=0 | `gates/gate_A_model_gate.txt` |
| B glTF-Validator 2.0.0-dev.3.10 | 修正前 641 错（全 accessor min/max）→ 修正后 39 文件 0 错 0 警 | `gates/gate_B_*` |
| C GLTFLoader r187 + R3F useGLTF | 各 40/40；404/损坏/503/>3s 4/4 无白屏回退（SwiftShader） | `gates/gate_C_dual_engine.json` |
| links_check.py（staged LINKS，临时 ag/ 分支） | OK | `gates/links_check_staged.txt` |

已知局限：D6 / D8 的 lod1 与 lod2 为同一文件。

### 4.4 staged（L4 PASS 后由 ag/ 分支落盘，Gemini 落 SMART_MODEL_REGISTRY）
- `staged/links/LINKS.md`（`bundle-worker-data` / `bundle-models-child-tray` = LINKED）
- `staged/verify/ag/VERIFY_bundle.md`（闸 / D9 / D4 / D6 / D1 实测）
- `staged/assets/3d/**`：30 个包围盒修正版生产 GLB + 14 份生产 MODEL_MANIFEST.json
- `staged/patches/D1_brand_notranslate.patch`

# U2_SUMMARY_R1.md（U1-bundle-R1 沙箱探索汇总与 U3 逐项审批包）

- **方向单**：`U1-bundle-R1`（方案 1 双合体 · R1 · 锚定 `L5@v02`）
- **沙箱分支**：`ag-u/bundle-U1`（严格隔离：零触碰 `web/`、`assets/3d/`、`design/`、`L5/v02/`、`checkout*`、`protected-data.json`）
- **基线回退锚点**：Git `main@8b15969` / tag `backup/bundle-L5v02-B0`；Drive `sv-model/bundle/_BACKUP_PRE_U1_L5v02/` + `sv-model/bundle/antigravity/U/R1/pre-run-sources/U1-bundle-R1_pre_run_sources.zip`（SHA-256 `15f6cfba...`）

## 一、1M 四池 Token 决算（已过 `scripts/u_quota.py check-runs` & `round-close`）

| 池名称 | 核定额度 | R1 实耗 | 剩余缓冲 | 状态 |
|---|---:|---:|---:|---|
| `POOL_OVERHEAD` | 50,000 | — | 50,000 | 正常 |
| `POOL_DIRECTIONS` | 750,000 | **372,000** | 378,000 | PASS（占方向池 49.6%，零超单方向上限） |
| `POOL_FOLLOWUP` | 150,000 | **0** | 150,000（预留 20k 可选给 D6 真机 GPU 接管） | PASS |
| `POOL_SUBMIT_RESERVE` | 50,000 | **0（严禁挪用）** | 50,000 | LOCKED |
| **合计（1M 总盘）** | **1,000,000** | **372,000** | **628,000** | **非空转（8/8 有结论·正向）** |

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

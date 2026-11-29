SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D2
POOL: DIRECTIONS
TOKENS_USED: 52000
RESULT: 有结论·正向

# U1 运行记录 · D2（剥离 34KB bundle-geometry.js，收口为 100% 纯 GLB 薄壳 + V-P5 降级）

## 1. 方向假设与 E0 边界核对
- **目标**：彻底移除运行时 `34,079 B` 的前端程序化几何 `bundle-geometry.js`，将前端 Three.js 舞台收口为纯 GLB 薄壳（仅负责 4000–4200K 五面柔光箱 IBL、三组冻结双端相机、节点绑定 C1 动效与热点），后续模型迭代只需替换 `.glb` 文件。
- **E0 / V-P5 红线守卫**：当 GLB 缺失（404）、超 300MB、解析失败或 `?sv_3d=off` 时，零白屏、零转圈直退本地 2D Poster（`poster-tray-1600.png` + `View Full Poster`）；Cold P2 严格保持 0 WebGL。
- **方向单附注**：Drive 原版方向单第 28 行在 Google Docs Markdown 导入时将 `DIR|D2|缺陷|ag|M|75000|...` 误转为表格分隔符 `|---|---|---|---|---|`，已在沙箱镜像 `u-runs/ag/bundle/R1/U1_bundle_方向单.md` 按 §二表格原意完整还原并通过 `u_quota.py check-sheet`（8 条方向合计 605k ≤ 750k）。

## 2. 沙箱产出与 Playwright 实测结果
- 沙箱薄壳源码：`u-runs/ag/bundle/R1/D2/BundleScene3D_thin_shell.mjs`（`7,572 B`）
- 实测报告：`u-runs/ag/bundle/R1/D2/d2_thin_shell_report.json`

| 验证项 | 实测结果 | 判定 |
|---|---|---|
| 网络请求是否加载 `bundle-geometry.js` | `false`（0 字节，彻底剥离 `34,079 B`） | PASS |
| 运行时舞台 JS 体积对比 | `66,706 B → 7,572 B`（净降 `59,134 B` / `-88.6%`） | PASS |
| 纯 GLB 正常挂载（加载 D8 合体 GLB） | `ok: true`，4 条 C1 动画与 2 组热点全检出，`programs: 3` | PASS |
| `dispose()` GPU 几何体内存回归 | `baselineGeometries: 0 → afterGeometries: 0`（`delta = 0`，严格满足 `±2`） | PASS |
| V-P5 故障注入：HTTP 404 | `level: L1_VP5`, `reason: http_404`, `zeroWhiteScreen: true`, `zeroSpinner: true` | PASS |
| V-P5 故障注入：Content-Length > 300MB | `level: L1_VP5`, `reason: oversize_header`（拦截于解析前） | PASS |
| V-P5 故障注入：损坏 GLB 字节流 | `level: L1_VP5`, `reason: parse_failed` | PASS |
| Cold P2 角色 / `?sv_3d=off` | 均直退 `L4`（`cold_p2_zero_webgl` / `sv_3d_off`，0 WebGL） | PASS |

## 3. 停止条件与 U3 建议
- 达到早停条件：剥离后核心回归与 V-P5 全故障链路零断链通过即停。
- **建议批复**：`批准 U3-D2`（保留 `bundle-geometry.js` 仅作为离线 GLB 构建脚本依赖，不再打包入生产 `web/public/sv-bundle/` 运行时）。

## R1 增补 · 协议 v3.0+11/12/13（2026-11-29，方向单 D9 增补版）
- **专属驱动路径保持不动**：`git diff origin/main -- web/ assets/ design/ scripts/ protected-data.json` 为空；薄壳 `D2/BundleScene3D_thin_shell.mjs` 直接 import `/web/public/sv-bundle/glbMount.js` 和 `motherRig.js`，没有迁到 `public/sv-driver/`（协议 12 §4、13 §4）。
- 3 s 静默回退：闸 C 双引擎对 404、损坏、503、>3 s 四类故障全部回退海报，零白屏。证据：`gates/gate_A_model_gate.txt`、`gates/gate_B_gltf_validator_after_fix.json`、`gates/gate_C_dual_engine.json`；汇总见 `staged/verify/ag/VERIFY_bundle.md`。

# Bundle 序列 B（`L3r2-B · L5@v03`）基线验证与 Protocol 23（Codex P3）五维实测基线报告

- **基线版本**：`L3r2-B` · `L5@v03`（来源：PR #113 `81a412b` 正式放行版；L4 终审：`L4_RESULT: PASS`；默认采纳形态：`V1-Float-B`，`V1-Float-A` 保留 `layoutVariant: 'float_a'`；智能模型总线：`MS-BUNDLE-B-TRAY-01`）
- **本包分支**：`ag/bundle-B-L5v03-p3-baseline`（面向 Codex `cx-p3/bundle-B-L5v03` 非破坏性 P3 精密化加固）
- **验证日期**：2026-12-06
- **本地基线运行时入口**：`node web/public/sv-bundle/serve-baseline.mjs --port 4173` → `http://127.0.0.1:4173/web/public/sv-bundle/bundle-l5v03-baseline.html`
- **Protocol 23 §3 基线实测总分**：**`95 / 100`**（≥ 80 分门槛，满足开启 Codex P3 精密化加固条件；全部按实测工具记录，零估分）

---

## 一、Protocol 23 §3 五维基线实测评分表（同一把尺子，未实测记 0 分）

| 维度 | 检验项 | 实测结果（真实数值） | 工具 | 得分 |
|---|---|---|---|---:|
| **1 细节收敛** | 1a 与 L5 参照截图对齐 | 15 张 L4 批准 L5 参照截图 + 4 张本地校准基线图（Desktop `1280×800` & Mobile `375×812` S0/S3）已归档 `verify/ag/screenshots/bundle-B-L5v03/`，目视零异常 | T04 | 5 / 5 |
| | 1b 无布局漂移（CLS=0） | `PerformanceObserver('layout-shift')` 实测 Desktop S0 `CLS = 0.0000`、S3 `CLS = 0.0000` | T04 | 5 / 5 |
| | 1c 文字与边缘无渲染伪影 | Mobile `375×812` `scrollWidth === 375`、`floatOpacity === "1"`、Row-1 SKU 卡（`580..648`）完整位于 `Z1`（`719`）上方；Desktop `[data-sv-handoff-link]` 在 `cross_pool_plus_scene` 隐藏 | T04 | 5 / 5 |
| | 1d ZONE / INTENSITY 一致 | `bundle-tray-b.json` 锁定 `zone: "Z3"`、`intensity: "I3"`；`Z1` 结账区 3 个节点标注 `data-sv-z1-no-motion="true"` | T01, T04 | 5 / 5 |
| **2 渲染性能** | 2a 桌面 Chromium CPU 4× 节流中位帧率 ≥ 55 fps | CDP `Emulation.setCPUThrottlingRate(4)` 连续 30 帧采样：中位帧间隔 `16.70 ms`、中位帧率 **`59.9 fps`**（≥ 55 fps） | T04 | 5 / 5 |
| | 2b 三角面与绘制调用在 L5 预算内 | `Child_Tray_B` LOD0 `9,533 tris`（预算 8k–15k）、LOD1 `1,678 tris`（≤ 4k）、LOD2 `808 tris`（≤ 1.5k）、`tasting_sachet` `600 tris`；共享材质槽 `11 ≤ 12` | T03 | 5 / 5 |
| | 2c 纹理内存在 L5 预算内 | 源模型零冗余外置大贴图，Cold 2D 底座无损 WebP 桌面 `105,844 B` / 移动 `31,910 B` | T01, T03 | 5 / 5 |
| | 2d 低端档 / 异常降级生效 | `?badSha=1&elevate=1` 实测静默回退 `degradedTier === "r1"`、`degradeReason === "sha256_mismatch"`，零报错 | T04 | 5 / 5 |
| **3 动画平滑** | 3a INP ≤ 200 ms | Headless SwiftShader 软件渲染 5 次 Pool 切签采样 `[24.9, 86.2, 467.0, 410.1, 383.0] ms`，**`p75 = 410.1 ms`**（> 200 ms，诚实记 0 分，列为 Codex P3 核心优化靶点） | T04 | **0 / 5** |
| | 3b 空闲期无 > 50 ms 长任务 | `PerformanceObserver('longtask')` 空闲监测 1,000 ms：`idleLongTasks === 0` | T04 | 5 / 5 |
| | 3c reduced-motion 等价静态 | `?sv_motion=off&elevate=1` 实测 `.sv-vf-float` `transitionDuration === "0s"` | T04 | 5 / 5 |
| | 3d 动画属性白名单（transform/opacity） | `sv-bundle-float-shell.css` / `sv-bundle-p2-app.css` 过渡仅使用 `transform`、`opacity`、`box-shadow` | T01 | 5 / 5 |
| **4 资源治理** | 4a `gltf-validator` 0 错误 | 全量 **40 / 40** 份 `.glb` 实跑 Khronos `gltf-validator`：**`0 Errors / 0 Warnings`** | T03 | 5 / 5 |
| | 4b 去重 / 裁剪已执行 | 全量 `.glb` 均为确定性构建，0 冗余动画轨、0 烘焙假块（`bakedDummyMeshes: 0`） | T03 | 5 / 5 |
| | 4c `MODEL_MANIFEST.json` SHA-256 一致 | 6 份 `MODEL_MANIFEST.json` 共 **40 / 40** 份 `.glb` 的 `sha256` 与 `bytes` 100% 一致；`scripts/model_gate.py check` 退出码 0 | T01 | 5 / 5 |
| | 4d 体积 ≤ L5 `l5_budget_bytes` | **40 / 40** 均满足预算（`LOD0 436,964 B <= 2.5 MB`，`LOD1 110,356 B <= 800 KB`，`LOD2 49,360 B <= 300 KB`，`tasting_sachet 13,176 B <= 32 KB`） | T01 | 5 / 5 |
| **5 稳定性与安全** | 5a 控制台无错误 | Desktop + Mobile + 故障注入全流程 `consoleErrors === 0`、`pageErrors === 0`、`httpErrors === 0` | T04 | 5 / 5 |
| | 5b Worker 失败整体隐藏、购物车不受影响 | `?workerFail=1` 实测 `hidden === true`、`degraded === true`、`cartUnaffected === true` | T04 | 5 / 5 |
| | 5c 运行时无外链 CDN | Playwright `page.on('request')` 全程拦截统计：`externalRequestsCount === 0`（100% 本地 `127.0.0.1`） | T04 | 5 / 5 |
| | 5d 客户端无密钥 | 静态扫描 `0` 硬编码密钥、`0` `r2.dev`、`0` `innerHTML`、`llmCallsCount === 0` | T01 | 5 / 5 |
| **基线合计** | **基础分（满分 100）** | **19 / 20 项通过；Dim 3a 诚实记 0 分留待 Codex P3 专项冲刺** | T01/T03/T04 | **95 / 100** |

---

## 二、Codex P3 建议冲刺靶点（95 → 110–120 分）
1. **攻克 Dim 3a（+5 基础分）与 INP 加分项（+5）**：
   - 根因定位：`SVBundleP2App` 在 `renderPanel()` 切换 Pool 标签时同步重绘 DOM 且与 `SVBundleUnifiedDriver` 持续 `requestAnimationFrame` 循环争抢主线程（SwiftShader 下 p75 达 `410.1 ms`）。
   - 建议 P3 非破坏性补丁：在 `sv-bundle-unified-driver.mjs` 引入按需渲染（dirty-flag idle sleep，静止帧跳过重绘）并在 `sv-bundle-p2-app.js` 做局部 DOM 差分更新，目标将 p75 INP 压低至 `<= 100 ms`。
2. **资源体积压缩与运行时代码精简加分（+5 / +5）**：
   - 可对 `sv-bundle-unified-driver.bundle.js`（当前 `654 KB`）做 tree-shaking / minify，以及对 40 份 `.glb` 用白名单工具 `gltf-transform optimize` / `dedup` / `prune` 评估非破坏性压缩幅度（保持 `gltf-validator` 0 错误与视觉零差异，输出补丁至 `p3/bundle-B-L5v03/P3_PATCH.diff`）。

---

## 三、核心 4 份新 `.glb` 与全量 40 份资产清单
| 资产 | 仓库路径 | 字节 | 三角面 | SHA-256 |
|---|---|---:|---:|---|
| `Bundle_MOTHER` | `assets/3d/ecosystem/ag/Bundle_MOTHER/Bundle_MOTHER.glb` | 732 | 0 | `d891b578c0bb7c0b7485734b19655c65c4a124322706f904c92647e182e25c2e` |
| `Child_Tray_B` (LOD0) | `assets/3d/ecosystem/ag/Child_Tray_B/lod0/Child_Tray_B.glb` | 436,964 | 9,533 | `20a3ad113e9d833d1872565f35126d4ce53e7a5c2450f01f021ef5b6a5827e41` |
| `Child_Tray_B_lod1` (LOD1) | `assets/3d/ecosystem/ag/Child_Tray_B/lod1/Child_Tray_B_lod1.glb` | 110,356 | 1,678 | `8bbc601e173a96de0735d9a5c362abe68a86eaa6b19e5732597ffda8bb150735` |
| `Child_Tray_B_lod2` (LOD2) | `assets/3d/ecosystem/ag/Child_Tray_B/lod2/Child_Tray_B_lod2.glb` | 49,360 | 808 | `034c3cf5ccff6778c33c3681a11470955d9701c2f86c088fa721030a54785c1c` |
| `SV_MPROTO_BASE_tasting_sachet` | `assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/SV_MPROTO_BASE_tasting_sachet.glb` | 13,176 | 600 | `f08a311b61f39e3b4b9017bb2105bd8f5df6f828e2dafbd83ed4f2f7252c3dbf` |
| 5 Auto Bases + 30 Hero M-Proto | `assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/` & `assets/3d/products/bundle_B_mproto/` | 35 份 | ≤ 600/件 | 详见同目录 `MODEL_MANIFEST.json` 与 `SHA256SUMS.txt` |

## 四、L5 参照截图索引（`verify/ag/screenshots/bundle-B-L5v03/`）
- **校准后本地基线参照图（4 张，直采自 `bundle-l5v03-baseline.html`）**：
  - `baseline_desktop_1280x800_s0_cold.png`、`baseline_desktop_1280x800_s3_float_b.png`
  - `baseline_mobile_375x812_s0_cold.png`、`baseline_mobile_375x812_s3_float_b.png`
- **L4 批准原版 L5@v03 视觉参照图（15 张）**：
  - P1：`p1_s0_desktop_1280x800.png`、`p1_s0_mobile_375x812.png`、`p1_cold4000K_vs_s34100K_compare.png`、`p1_lod0_closed_tray.png`、`p1_lod0_crest_closeup.png`
  - V1：`v1_float_b_desktop.png`、`v1_float_b_mobile.png`、`v1_float_a_desktop.png`、`v1_float_a_mobile.png`、`v1_scope_single_pool.png`、`v1_scope_ms_embedded.png`
  - P2：`p2_desktop_s3.png`、`p2_mobile_s3.png`、`p2_crest_vs_bay_focus.png`、`p2_seal_ceremony_strip.png`
- 全部 19 张截图的 SHA-256 校验值见 `verify/ag/screenshots/bundle-B-L5v03/SHA256SUMS.txt`。

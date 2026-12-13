# L4_REVIEW_bundle_series_a_U1_R1.md（序列A · U1-bundle-R1 L4 复核数据）

- **SERIES_ID**: 序列A（第一代 Bundle 全生态 3D 模型）
- **ITEM**: model-ecosystem/bundle (+ model-product/bundle + theme/bundle)
- **SHEET_ID**: U1-bundle-R1（方案 1 · 双合体：MV-02 架构母本 + MV-01 三处精雕件 + 材质槽合并 ≤ 12）
- **BASE_L5**: L5@v02 (sv-model/bundle/L5/v02/L5_bundle_v02_手册.md)
- **MODEL_BENCHMARK**: L3 r2
- **U3_APPROVAL**: APPROVED_BY_USER (U3-D1 .. U3-D9 全量批准；R3 / R4 / R5 已裁决)
- **SANDBOX_BRANCH**: ag-u/bundle-U1（证据来源：U1-bundle-R1_U2_D1-D9.zip）
- **DRIVE_UPLOAD_MODE**: MANUAL_UPLOAD_AFTER_30S_TIMEOUT（30 秒内无法链接 Drive，暂停 Drive 上传，由用户手动上传本对话转文档）

L4_RESULT: PASS

## 1. 审批与基线锁定摘要
- 序列A 正式编号第一代 Bundle 全生态 3D 模型（Mother 母模型 + Hot 活跃子模型 + Cold 沉睡子模型 P2），交互与精雕基准锁定为 **L3 r2**。
- U3-D1 .. U3-D9 全部获批通过；额度消耗记录于 `ROUNDS.md`（`ROUND|1|2026-11-30 01:43|OK|522000`），总额 `1,000,000`、方向池 `680,000 ≤ 750,000`、`POOL_SUBMIT_RESERVE 50,000` 未挪用。
- 裁决汇总：
  - **R4**：默认市场维持 **HK**，文案与语言内容统一对齐 **英文（English）**；`D1_brand_notranslate.patch` 5 处静态文本准予合入，`hero-bridge.html` L249/L253 默认词 `"About SpaceVanta"` 保持并按需加 `translate="no" class="notranslate"`。
  - **R3**：R2 `sv-models` 存储对象按 `MODEL_MANIFEST.json` 校准上传（覆盖旧版 `46,416 B` 的 `Child_Tray.glb` 为 `156,468 B` 新版，并补齐 30 个缺失键；对象 `Content-Type` 变更走 `requests/CFOPS/`，禁 `r2.dev`）。
  - **R5**：`BUNDLE-WORKER-010K` 暂不新增 `glb`/`mProtoId` 字段，沿用 `MODEL_MANIFEST.json` 动态映射与 `[data-sv-dna]` 兼容回读。

## 2. U3-D1 .. U3-D9 逐项复核结论
- **U3-D1（PASS）**：`Bundle_MOTHER_D1.glb`（732 B）显式导出 `Bundle_MOTHER`、`anchor_A`、`anchor_B`、`anchor_C`，坐标、挂载顺序 `anchor_A → anchor_B → anchor_C → anchor_A` 与 `anchorBRotor: false` 对齐（0 三角/0 材质/0 阴影）；默认市场 **HK** + 英文内容对齐已确认。
- **U3-D2（PASS）**：`bundleGeometryJsLoadedInNetwork: false`，剥离 `34,079 B` 程序化几何，纯 `.glb` 薄壳运行时降至 `7,572 B`（-88.6%），保留 `public/sv-bundle/` 路径与 V-P5 `3s` 超时静默回退（零白屏、零转圈）。
- **U3-D3（PASS）**：9 款现役 `SV_MP_SKU_01..09_v01` + 2 款异形占位件实现 `min.y = 0.0000 mm` 自动居中贴合与容差自适应，零穿模挂载，`clip_slot_swap` 临界阻尼零穿底；三层技术闸 A/B/C（40/40 通过，修复 641 个 bounds 错误后 0 错误）与 13 份暂存 `MODEL_MANIFEST.json` 齐全。
- **U3-D4（PASS）**：Workers Assets / R2 自定义域 / KV 指针三后端热切换与超时/503/断网 V-P5 熔断实测通过，KV 五禁 6/6 拦截，零 `r2.dev`，`checkout*` 改动为 0；R2 新包同步按 R3 校准执行。
- **U3-D5（PASS）**：`AGENT_SLOT_BUNDLE_G0` 3 类入站只读事件与 `sv:bundle:state_snapshot` 响应通过，闭盖派发 `focus_bay(3)` 自动先开盖 `72°`；3 类非法载荷拦截，`llmCallsCount = 0`，375px 右缘无裁切，`?sv_agent=off` 无痕折叠；待落盘稿由 `design/` 分支合入 `design/smart-model/SMART_MODEL_REGISTRY.md`。
- **U3-D6（PASS）**：方案 1 双合体（MV-02 底座 + MV-01 三段式铰链/腰线暗槽/盖缘亮钢折光棱 + 五阶粗糙度），LOD0 `1,560` 三角（122,004 B），LOD1/LOD2 `1,368` 三角，严格锚定 **L3 r2** 2 组核心热点与 4 条 C1 动效，附 200% 微距与 `hidpi_real_device_verify.html` 验证页。
- **U3-D7（PASS）**：Cold P2 90° 俯视 WebP 映射卡总体积由 `156,524 B` 降至 `25,152 B`（-83.9%），`S0 → S3` 最大色差 $\Delta E_{2000} = 0.261 \le 2.0$，375px 下 `S0` 保持 `0 WebGL · 0 GLB` 且零横滚，D-09 顺序 `Trust → Motivate → Remember` 有效。
- **U3-D8（PASS）**：`Child_Tray.glb` 材质槽从 `37` 个合并至 `12` 个共享标准槽（-67.6%），LOD0 `108,804 B`（1,560 三角），换季单实例切换与 E0 锁定通过。
- **U3-D9（PASS）**：`bundle` Worker 4 条公共 GET 路由全 HTTP 200（`bundle/pool` p50 `1007.5 ms`，`bundle/offer` p50 `38.0 ms`），3 组套装 × 6 格（18 款真实商品）动态挂载 `min.y = 0.00000`，`links_check.py` 通过，`>3s`（3001 ms 中止）/503/畸形/CORS/未配置均静默回退 V-P5。

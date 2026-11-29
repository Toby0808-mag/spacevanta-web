# CR-bundle-U1R1-D9-endpoints · bundle Worker 业务路由与 endpoints.json 缺失

- CR_ID: CR-bundle-U1R1-D9-endpoints
- ITEM: model/bundle · U1-bundle-R1 · D9（关联 D1 / D4）
- BRANCH: ag-u/bundle-U1
- BASE_L5: L5@v02
- RAISED_BY: Antigravity
- RAISED_AT: 2026-11-29
- STATUS: OPEN（等待用户提供 endpoints.json；用户 2026-11-29 已确认：先做完其余方向，D9 记 PARTIAL 并提交本 CR）

## 1. 未定义项
方向单 D9 要求"经 endpoints.json 键名 bundle.resolve / quote / rules / cross_pool / assigned_pool / curated_sets 从 bundle Worker 实时拉取"。实测情况：
1. 仓库（origin/main f9f3506）、Drive（全盘按名称搜索）和 SpaceVanta-Base-theme-0.5.4.zip 里都**没有 endpoints.json**。
2. Worker 本身在线：`GET https://space-vanta-bundle.huzetao.workers.dev/` → 200 `{"ok":true,"service":"space-vanta-bundle","version":"BUNDLE-WORKER-010K","db":true}`，20 次采样 p50 32 ms、p95 145.5 ms。
3. 按 L3 工程稿段 5 CONTRACT 的路径发只读 GET（`/api/bundle/pool`、`/api/bundle/assigned-pool`、`/api/bundle/cold-cards`，以及 resolve/rules/cross_pool/curated_sets 的常见写法）→ 全部 **404 `{"ok":false,"error":"not-found"}`**。证据：`u-runs/ag/bundle/R1/D9/worker_route_probe_2026-11-29T0206Z.log`、`u-runs/ag/bundle/R1/D9/d9_live_report.json`。
4. 部分 404 请求在 Worker 侧观察到约 4.1 s 的延迟尖峰（31 次中 11 次 >3 s）。生产中会触发 3 s 中止和静默回退，属于预期行为，但建议 Worker 方关注。
5. Worker CORS 只放行 `https://spacevanta.com`（R2 自定义域同样如此）。非生产源（预览/本地）浏览器调用会被拦截并静默回退。这是正确的安全配置，这里只作记录。

## 2. 请求
- **R1（必需）**：用户提供正式 `endpoints.json`（或各键 → 方法/路径/参数的对照表）。收到后，Antigravity 替换 `u-runs/ag/bundle/R1/D9/endpoints.bundle.proposed.json`，重跑 `run_d9_live`，把 D9 从 PARTIAL 改为实测结论；按 07 §FOLLOWUP 计入复核池。
- **R2（信息）**：如果业务路由尚未在 Worker 上实现，需要另走 `requests/BACKEND/`（04 §6）。Antigravity 不改 Worker。
- **R3（D4 关联，用户操作）**：R2 `sv-models` 上 `m/bundle/child/lod0/Child_Tray.glb` 是旧版（46,416 B，sha256 `833cbc4d…`），不等于主干 L5@v02 的 154,996 B；另有 lod1/lod2、9 款 SKU×3 LOD 和 Bundle_MOTHER 共 30 个键 404。请按 `u-runs/ag/bundle/R1/staged/assets/3d/**/MODEL_MANIFEST.json` 上传（协议 11 §6，由用户放置）。可选：对象 Content-Type 设为 `model/gltf-binary`（目前是 `application/octet-stream`），这属于默认外配置，需走 `requests/CFOPS/`。
- **R4（D1 关联，设计决定）**：`web/sections/hero-bridge/hero-bridge.html` L249/L253 的品牌词来自主题设置 `seo_heading` 的默认值 `"About SpaceVanta"`，标记层无法只包裹品牌词。需要 hero-bridge L5 定一个方案（例如拆成"前缀文案 + 固定品牌 span"）。其余 5 处静态品牌词的补丁已备好：`u-runs/ag/bundle/R1/staged/patches/D1_brand_notranslate.patch`。

## 3. 影响
D9 链路（sv-core `SpaceVanta.api.get('bundle', …)` → `planBaysFromWorker` → D3 自动挂载）已用契约形状的试验数据（`_trial/D9/FIXTURE_assigned_pool.json`，明确标为非 Worker 返回）验证 6/6 挂载、min.y=0。降级链路已在实机路由上验证：404、CORS、>3 s、503、畸形 200、未配置共 6 种情况，全部静默回退 V-P5，零白屏、零 undefined、零 "· ·"。只差正式路由，就能把试验数据换成实时数据。

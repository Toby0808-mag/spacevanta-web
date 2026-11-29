# CR-bundle-U1R1-D9-endpoints · bundle Worker 业务路由与 endpoints.json 缺失

- CR_ID: CR-bundle-U1R1-D9-endpoints
- ITEM: model/bundle · U1-bundle-R1 · D9（关联 D1 / D4）
- BRANCH: ag-u/bundle-U1
- BASE_L5: L5@v02
- RAISED_BY: Antigravity
- RAISED_AT: 2026-11-29
- STATUS: PARTIALLY_RESOLVED（**R1/R2 已由主干 `contracts/ENDPOINTS.md` v3.5 解决**，D9 真实路由实测 `LIVE_PASS`；R3/R4 与新增 R5 仍待确认）

## 1. 进展更新（2026-11-29T23:08Z · 对齐主干 v3.4/v3.5 后）
- 主干 `a5d4643` 已合入 `contracts/ENDPOINTS.md`（v3.5）、`workers/bundle/src/index.js`、`web/theme.config.json`（已填 `sv_endpoint_bundle`）。
- 真实公共路由为 `GET /bundle/pool`、`GET /bundle/offer`、`GET /bundle/featured`、`GET /bundle/set`（无 `/api` 前缀）。
- 实机复跑 `run_d9_live.mjs`：**4 条业务 GET 路由全部 HTTP 200**（`bundle/pool` p50 1007.5 ms、`bundle/offer` p50 38.0 ms），3 组实时套装 × 6 格 `bay_1..bay_6`（18 款真实商品）全部挂载成功（`min.y = 0.00000`），CORS 拦截与 >3 s（3001 ms 中止）/503/畸形/未配置全部静默降级。D9 结论已由 `PARTIAL` 升级为 **`LIVE_PASS`**。

## 2. 仍待处理的事项
- **R1 / R2（已解决）**：真实路由已由 `contracts/ENDPOINTS.md` v3.5 提供且线上全 200。
- **R3（D4 关联，用户操作，OPEN）**：R2 `sv-models` 上 `m/bundle/child/lod0/Child_Tray.glb` 是旧版（46,416 B，sha256 `833cbc4d…`），另有 30 个键 404。请按 `u-runs/ag/bundle/R1/staged/assets/3d/**/MODEL_MANIFEST.json` 上传（协议 11 §6）；对象 Content-Type 改为 `model/gltf-binary` 需走 `requests/CFOPS/`。
- **R4（D1 关联，设计决定，OPEN）**：`web/sections/hero-bridge/hero-bridge.html` L249/L253 的品牌词来自设置默认值 `"About SpaceVanta"`，需 hero-bridge L5 裁定；另主干 `web/theme.config.json` 中 `sv_default_market` 当前为 `"hk"`，需确认全站默认市场口径（`us` vs `hk`）。
- **R5（集成信息，OPEN）**：① `BUNDLE-WORKER-010K` 商品项暂不含 `glb`/`mProtoId` 字段，3D 挂载目前按 `MODEL_MANIFEST.json` 动态映射；② 主干新版 `web/public/sv-dna/sv-core.js` 未将 `data-models-base` 挂到 `SV.config.modelsBase`，建议后续在 `sv-core.js` 补回该字段（D9 驱动已兼容从 `[data-sv-dna]` 回读）。

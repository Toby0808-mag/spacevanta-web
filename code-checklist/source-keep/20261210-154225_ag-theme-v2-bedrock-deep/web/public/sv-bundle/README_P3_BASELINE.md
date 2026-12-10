# Bundle Series B（`L3r2-B · L5@v03`）Codex P3 基准运行时工程说明

本目录与关联的 `assets/3d/`、`web/public/sv-bundle-cold2d/`、`web/public/bundle-child-cold/`、`web/public/sv-driver/` 及 `verify/ag/screenshots/bundle-B-L5v03/` 共同构成 **Protocol 23（精密化加固 P3）** 的只读基线运行时工程（原文件由 Antigravity 维护，Codex P3 在 `cx-p3/bundle-B-L5v03` 分支仅向 `p3/bundle-B-L5v03/` 输出非破坏性补丁 `P3_PATCH.diff`、`P3_REPORT.md` 与 `P3_SCORE_R<n>.md`，严禁修改原文件）。

## 1. 一键本地启动（零外链、纯 `127.0.0.1`）
```bash
node web/public/sv-bundle/serve-baseline.mjs --port 4173
```
启动后访问：
- S0 Cold 2D 基线：`http://127.0.0.1:4173/web/public/sv-bundle/bundle-l5v03-baseline.html`
- S3 3D Float-B 默认态：`http://127.0.0.1:4173/web/public/sv-bundle/bundle-l5v03-baseline.html?elevate=1`
- S3 3D Float-A 备选布局：`http://127.0.0.1:4173/web/public/sv-bundle/bundle-l5v03-baseline.html?elevate=1&layout=float_a`
- `single_pool` 首页权限 + 市场前缀校验：`http://127.0.0.1:4173/web/public/sv-bundle/bundle-l5v03-baseline.html?scope=single_pool&market=gb`
- `ms_embedded` 嵌入式只读态：`http://127.0.0.1:4173/web/public/sv-bundle/bundle-l5v03-baseline.html?scope=ms_embedded&elevate=1`
- 降级与安全检查：
  - `?badSha=1&elevate=1`（SHA-256 失配 → 静默降级 `r1` / 2D）
  - `?sv_motion=off&elevate=1`（`reduced-motion` 等价静态 `0s`）
  - `?workerFail=1`（Worker 失效 → 组件整体隐藏、购物车不受影响）

## 2. 工程组成清单
- **页面与参考模板**：
  - `web/public/sv-bundle/bundle-l5v03-baseline.html`（本地可运行基线页）
  - `web/public/sv-bundle/serve-baseline.mjs`（零依赖本地静态服务器，含 `/product/*` 本地 R2 键映射）
  - `web/public/sv-bundle/sline-ref/{home-core-showcase.html, sv-bundle-workspace.html}`（`L5@v03` Sline 区块只读参照）
- **驱动与样式**：
  - `web/public/sv-bundle/{sv-bundle-unified-driver.mjs, sv-bundle-unified-driver.bundle.js, sv-bundle-p2-app.js, sv-bundle-p2-app.css, sv-bundle-float-shell.js, sv-bundle-float-shell.css, sv-bundle-tokens-bridge.css}`
  - `web/public/sv-bundle-cold2d/{sv-bundle-cold2d-map.js, sv-bundle-cold2d-map.css, bay-projection.desktop.json, bay-projection.mobile.json}`
  - `web/public/sv-driver/catalog-adapter/{CatalogFeedAdapter.js, catalog-bundle-seed.v1.json, schema.v1.json}`
  - `web/public/sv-driver/fx/model/{sv-fx-model.js, profiles/bundle-tray-b.json}`
- **静态资源与 3D 源模型（40 份 `.glb` + Cold 2D WebP）**：
  - `assets/3d/ecosystem/ag/Bundle_MOTHER/`（732 B §0 不可见技术根）
  - `assets/3d/ecosystem/ag/Child_Tray_B/`（`LOD0/1/2` + 6 款 `mproto-base` 含 `SV_MPROTO_BASE_tasting_sachet.glb`）
  - `assets/3d/products/bundle_B_mproto/`（30 款 Hero 3D `.glb` + 7 张 Cold P2 WebP）
  - `web/public/bundle-child-cold/`（4000K 空托盘 6 格桌面/移动 WebP + T1-A 静态图）
- **L5 参照截图与实测基线评分**：
  - `verify/ag/screenshots/bundle-B-L5v03/`（15 张 L4 批准 L5 参照图 + 4 张本地校准基线图 + `SHA256SUMS.txt`）
  - `verify/ag/VERIFY_bundle_B_L5v03.md`（Protocol 23 §3 五维基线实测评分表）

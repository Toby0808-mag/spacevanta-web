# Bundle 序列 B（`L3r2-B · L5@v03`）主干晋升与三项 L4 微校准终验报告

- **分支**：`ag/bundle-B-L5v03`
- **基准定型**：`L3r2-B` · `L5@v03`（采用 `V1-Float-B` 默认形态，`V1-Float-A` 保留 `layoutVariant: 'float_a'`；`MS-BUNDLE-B-TRAY-01` 已登记入 `SMART_MODEL_REGISTRY.md`）
- **前置合入**：PR #110（`design/` L4 PASS + 放行书 + `SMART_MODEL_REGISTRY.md`）、PR #111（`gov/` 采纳批复 + `.actual.md` + `quota/LEDGER.md`）、PR #112（Tumbler & Choco `P1+P2` 共享驱动无损并流）
- **核验日期**：2026-12-04

## 一、4 份新 `.glb` 资产终检（Gate A / B / C 全绿）
| 资产 | 路径 | 字节 | 三角面 | 材质槽 | SHA-256 | Gate A/B/C |
|---|---|---:|---:|---:|---|---|
| `Child_Tray_B` (LOD0) | `assets/3d/ecosystem/ag/Child_Tray_B/lod0/Child_Tray_B.glb` | 436,964 | 9,533 | 11 | `20a3ad113e9d833d1872565f35126d4ce53e7a5c2450f01f021ef5b6a5827e41` | PASS (0E/0W/0I/0H, 56.5 ms) |
| `Child_Tray_B_lod1` (LOD1) | `assets/3d/ecosystem/ag/Child_Tray_B/lod1/Child_Tray_B_lod1.glb` | 110,356 | 1,678 | 11 | `8bbc601e173a96de0735d9a5c362abe68a86eaa6b19e5732597ffda8bb150735` | PASS (0E/0W/0I/0H) |
| `Child_Tray_B_lod2` (LOD2) | `assets/3d/ecosystem/ag/Child_Tray_B/lod2/Child_Tray_B_lod2.glb` | 49,360 | 808 | 10 | `034c3cf5ccff6778c33c3681a11470955d9701c2f86c088fa721030a54785c1c` | PASS (0E/0W/0I/0H) |
| `SV_MPROTO_BASE_tasting_sachet` | `assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/SV_MPROTO_BASE_tasting_sachet.glb` | 13,176 | 600 | 2 | `f08a311b61f39e3b4b9017bb2105bd8f5df6f828e2dafbd83ed4f2f7252c3dbf` | PASS (0E/0W/0I/0H, minY=0) |

## 二、3 项 L4 必带微校准实机 Playwright 核验
1. **`single_pool` 跨页 `handoffUrl` 市场前缀**：
   - `SVBundleP2App` & `SVBundleFloatShell` 均改经 `SpaceVanta.market.buildPath('pages/bundles')`（兜底 `SpaceVanta.market.get()` → `marketCode` → `location.pathname` → `/en-hk/pages/bundles`）。
   - Playwright 实测：GB 市场生成 `/en-gb/pages/bundles?bays=P1-01%2CP1-02%2CP1-03%2CP1-04%2CP1-05R%2C&source=home-core-showcase&scope=cross_pool_plus_scene&layout=float_b`；无 `SpaceVanta.market` 兜底生成 `/en-hk/pages/bundles?...`，全量无损带参。
2. **Mobile `375×812` `62vh` `V1-Float-B` 刻字槽按需展开与首屏露卡**：
   - 初始打开（默认含 `P5-02R`、激活 `Pool 1` 标签）：`scrollWidth === 375`，`floatOpacity === "1"`，`engraveBodyHidden === true`，折叠为单行触发胶囊 `Pool 5 · 48h Laser Engraving ▸`；第一排两张 SKU 卡（`P1-01`、`P1-02`，`top=580..bottom=648`）100% 完整露出于 `Z1` 结账栏（`z1Top=719`）上方（净余 `71 px`，第二排顶部同步露出）。
   - 切换至 `Pool 5` 标签 → `engraveBodyHidden === false` 自动展开；切回 `Pool 1` → 自动收起；点击折叠胶囊 → 手动展开。
3. **清单元数据与驱动哈希校准**：
   - `assets/3d/ecosystem/ag/Child_Tray_B/lod{0,1,2}/MODEL_MANIFEST.json` 全部修正 `"request": "requests/P1/bundle-B-cold2d-realcard-mapping-p1.request.md"`、`l5: "L5@v03"`、`in_repo: true`、`status: "IN_MAIN_REGISTERED"`。
   - `assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/MODEL_MANIFEST.json` 合并登记第 6 款 `SV_MPROTO_BASE_tasting_sachet.glb`（`count: 6`, `in_repo: true`）并刷新 `SHA256SUMS.txt`。
   - `web/public/sv-driver/sv-driver-hub.js` `trayLodSha256`、`tastingSachetSha256`、`autoBaseUrl` 及 `web/public/sv-driver/fx/REGISTRY.json`（保留 Tumbler/Choco 新增 3 条目并更新 `svfx-bundle-tray-b`）全部同步；Playwright 挂载校验 `degradedTier === "r2"`、`degradeReason === null`、`activeWebGL === 1`、`llmCallsCount === 0`。

## 三、红线零触碰核验
- 序列 A `L5@v01..v03`、序列 B `L5@v01/v02`、`732 B Bundle_MOTHER.glb`、`checkout*`、`protected-data.json`、线上 `workers/` 全部零改动、零删除。
- `SCOPE` 内 `_trial/` 与 `*.bak/*.old/*~/.DS_Store` 100% 清零。

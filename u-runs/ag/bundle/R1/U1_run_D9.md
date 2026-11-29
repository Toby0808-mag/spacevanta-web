SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D9
POOL: DIRECTIONS
TOKENS_USED: 70000
RESULT: 有结论·正向

# U1 运行记录 · D9（worker-bundle 实机连接：bundle Worker → bay_1..bay_6 实时挂载）

> **结论分级：LIVE_PASS（已对齐主干 `contracts/ENDPOINTS.md` v3.5 真实路由，实机 HTTP 全 200，3 组实时套装 × 6 格 `bay_1..bay_6` 全部真实数据挂载成功，`min.y = 0.00000`，降级链路全绿）。**
> 附两项真实集成发现（不掩饰）：① 线上 `BUNDLE-WORKER-010K` 返回 Shopline 商品字段（`id/title/image/url/variantId/available/mode/options`），暂不含 `glb`/`mProtoId`，3D 挂载目前按 `MODEL_MANIFEST.json` 动态清单映射，待 `catalog`/`bundle` Worker 补字段后直读；② 主干合入的新版 `sv-core.js` 未把 `data-models-base` 挂到 `SV.config.modelsBase`，驱动已兼容从 `[data-sv-dna]` 回读。

## 1. 方向假设与红线核对
- 假设：bundle Worker（已开放，`links/LINKS.md` 中 `bundle` 为 LINKED，`web/theme.config.json` 已配 `sv_endpoint_bundle`）经 `contracts/ENDPOINTS.md` 契约路由下发实时套装与商品数据，前端零硬编码 SKU/价格，实时驱动 `bay_1..bay_6` 挂载。
- 红线：只读调用（仅 GET；`bundle/evaluate` 与 `bundle/signal` 是 POST，不调用）；不改 Worker 代码；`protected-data.json` 和 `checkout*` 零触碰；KV 五禁；驱动层永不抛错、不阻塞首屏、3 s 超时静默回退；零硬编码价格/SKU。

## 2. 沙箱产出
| 文件 | 说明 |
|---|---|
| `u-runs/ag/bundle/R1/D9/bundleWorkerBayFeed.mjs` | D9 驱动模块。经生产 `SpaceVanta.api.get('bundle', path, { count: 6 })`（sv-core：GET、https-only、3000 ms abort、永不抛错）拉取 `bundle/pool` 与 `bundle/offer`，`planBaysFromWorker` 解析 `sets[i].items` 驱动 `bay_1..bay_6`，交给 D3 `autoFitExternalSkuToBay` 挂载。**文件内零 SKU、零价格、零池字面量**；`safeJoin` 保证零 "undefined"、零 "· ·" |
| `u-runs/ag/bundle/R1/D9/endpoints.bundle.proposed.json` | 已对齐 `contracts/ENDPOINTS.md` v3.5 真实路由（`bundle/pool`、`bundle/offer`、`bundle/featured`、`bundle/set`、`scene/items`） |
| `u-runs/ag/bundle/R1/D9/d9_live_report.json` | 真实路由 HTTP 采样 + 8 个浏览器场景（含 3 组实时套装真实数据挂载 + 5 种降级）完整报告 |
| `u-runs/ag/bundle/R1/D9/worker_route_probe_2026-11-29T0206Z.log` | 首轮（对齐前按 `/api/bundle/*`）历史探测留档 |
| `u-runs/ag/bundle/R1/staged/links/LINKS.md` | 待落盘：新增 `LINK\|bundle-worker-data\|worker\|bundle\|LINKED\|-\|…`；已过 `scripts/links_check.py`（`gates/links_check_staged.txt`） |

## 3. 真实路由实机实测（2026-11-29T23:08Z，云端 VM 出网，Origin=https://spacevanta.com）
| 路由 | 状态 | HTTP 耗时（p50 / max） | CORS / 返回要点 |
|---|---|---|---|
| `GET /` ×10 | **200** | **53.1 ms / 204.2 ms** | `BUNDLE-WORKER-010K`，`db:true` |
| `GET /bundle/pool?count=6` ×5 | **200** | **1007.5 ms / 1390.1 ms** | `ACAO: https://spacevanta.com`，`max-age=60`，返回 **3 组实时套装 × 6 商品 = 18 款真实商品**（`Coffee & Breakfast Rituals`、`Crafted Treats & Wholesome Snacks`、`Everyday Essentials`） |
| `GET /bundle/offer?count=6` ×5 | **200** | **38.0 ms / 51.2 ms** | `ACAO: https://spacevanta.com`，实时周期 `01`，3 档折扣码（`SV-01-B1-3/4/6`，3%/5%/7%） |
| `GET /bundle/featured` ×5 | **200** | **1168.0 ms / 1192.3 ms** | `ACAO: https://spacevanta.com`，返回今日推荐套装 |
| `GET /bundle/set?collection=12277697814247571530271170&count=6` ×5 | **200** | **985.5 ms / 988.8 ms** | `ACAO: https://spacevanta.com`，返回单集合 6 商品 |
| `POST /bundle/evaluate`、`/bundle/signal` | 未调用 | — | 只读约束 |

## 4. 浏览器真实数据挂载与降级场景（headless Chrome，生产 sv-core.js + D9 模块 + D3 适配器 + vendor three r187）
| 场景 | 状态 | HTTP 耗时 | 挂载 | 实时折扣码 | 海报 V-P5 | 白屏 / undefined / "· ·" / 异常 |
|---|---|---|---|---|---|---|
| A1 实机 Worker（非生产源 `127.0.0.1`，CORS 拦截） | degraded_vp5 | 127 ms | 0 | — | 显示 | 0 / 0 / 0 / 0 |
| **A2 真实 Worker 数据 · Set 0（Coffee & Breakfast Rituals）** | **live_6_of_6** | **1201 ms** | **6/6，`min.y = 0.00000`** | `SV-01-B1-6` (7%) | 隐藏 | 0 / 0 / 0 / 0 |
| **A3 真实 Worker 数据 · Set 1（Crafted Treats & Wholesome Snacks）** | **live_6_of_6** | **994 ms** | **6/6，`min.y = 0.00000`** | `SV-01-B1-6` (7%) | 隐藏 | 0 / 0 / 0 / 0 |
| **A4 真实 Worker 数据 · Set 2（Everyday Essentials）** | **live_6_of_6** | **998 ms** | **6/6，`min.y = 0.00000`** | `SV-01-B1-6` (7%) | 隐藏 | 0 / 0 / 0 / 0 |
| C 模拟 >3 s（4.5 s 响应） | degraded_vp5 | **3001 ms 中止** | 0 | — | 显示 | 0 / 0 / 0 / 0 |
| D HTTP 503 | degraded_vp5 | 18 ms | 0 | — | 显示 | 0 / 0 / 0 / 0 |
| E 200 但返回 HTML（畸形） | degraded_vp5 | 18 ms | 0 | — | 显示 | 0 / 0 / 0 / 0 |
| F 未配置 `sv_endpoint_bundle` | degraded_vp5 | 0 ms（不发请求） | 0 | — | 显示 | 0 / 0 / 0 / 0 |

## 5. 停止条件判定
- ✅ 真实路由全 200，实时商品数据驱动 3 组套装 `bay_1..bay_6` 全部 6/6 挂载成功、`min.y = 0.00000`。
- ✅ 实机连通状态、HTTP 耗时、>3 s（3001 ms 中止）与 5xx/畸形/CORS/未配置静默降级、零白屏、零 undefined、零 "· ·" 全部实测通过并写入 `staged/verify/ag/VERIFY_bundle.md`。
- ✅ `links_check.py` 全绿；主干 `links/LINKS.md` 与 `web/theme.config.json` 已配置 `bundle` 端点。

## 6. U3 建议
- 建议批复：`批准 U3-D9（LIVE_PASS）`。

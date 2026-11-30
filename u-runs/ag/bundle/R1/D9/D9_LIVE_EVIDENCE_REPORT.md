# D9 实机连通与降级专项实测报告（U1-bundle-R1 · L5@v02 · 对齐 contracts/ENDPOINTS.md v3.5）

- **结论**：`LIVE_PASS`（4 条只读 GET 业务路由全 200；3 组实时套装 × 6 格 `bay_1..bay_6` 共 18 款真实商品全部动态挂载成功、`min.y = 0.00000`；5 类异常/超时全部静默降级、零白屏、零 `undefined`、零 `"· ·"`、`checkout*` 零触碰）
- **实测时间**：`2026-11-29T23:08:43Z`（对齐主干 `origin/main@a5d4643`）
- **沙箱分支**：`ag-u/bundle-U1`（只读调用线上 Worker，未改动 Worker 代码、主干源码、`protected-data.json` 与 `checkout*`）
- **原始证据文件**：`u-runs/ag/bundle/R1/D9/d9_live_report.json`

---

## 一、连接与路由配置

### 1.1 `endpoints` 映射键、只读接口路径与参数
来源：主干 `contracts/ENDPOINTS.md`（v3.5）+ `web/theme.config.json`（`sv_endpoint_bundle` → `[data-sv-dna] data-endpoint-bundle` → `SpaceVanta.config.endpoints.bundle`）。  
沙箱映射文件：`u-runs/ag/bundle/R1/D9/endpoints.bundle.proposed.json`（`status: ALIGNED_WITH_CONTRACTS_ENDPOINTS_V3_5`），基址 `https://space-vanta-bundle.huzetao.workers.dev`。

| 映射键 | HTTP 方法 | 接口路径 | 查询参数 | D9 只读调用情况 |
|---|---|---|---|---|
| `bundle.pool` | `GET` | `bundle/pool` | `count=6` | ✅ 已实机调用（全部有效套装 + 商品 + `unlock`） |
| `bundle.offer` | `GET` | `bundle/offer` | `count=6`（可选 `collection`） | ✅ 已实机调用（当前周期档位与折扣码） |
| `bundle.featured` | `GET` | `bundle/featured` | 无 | ✅ 已实机调用（今日推荐套装） |
| `bundle.set` | `GET` | `bundle/set` | `collection=<ID>&count=6`（可选 `handle`） | ✅ 已实机调用（单集合商品） |
| `bundle.scene` | `GET` | `scene/items` | `collection=<ID>` | 契约已登记 |
| `bundle.evaluate` | `POST` | `bundle/evaluate` | — | ⛔ D9 只读约束不调用 |
| `bundle.signal` | `POST` | `bundle/signal` | — | ⛔ D9 只读约束不调用 |

调用方式：统一经生产 `web/public/sv-dna/sv-core.js` 的 `SpaceVanta.api.get('bundle', path, params, { ttl: 0 })`（强制 `https://`、`credentials: 'omit'`、`3000 ms` `AbortController` 超时、失败静默返回 `null`）。

### 1.2 `links/LINKS.md` 登记条目
- **主干 `links/LINKS.md` 已有条目**：
  ```text
  LINK|bundle|worker|https://space-vanta-bundle.huzetao.workers.dev|LINKED|-|主题设置 sv_endpoint_bundle 目前为空，需配置
  LINK|models-base|model|https://assets.spacevanta.com/m/bundle|LINKED|-|R2 sv-models 自定义域；主题设置 sv_models_base
  ```
- **沙箱待落盘 `u-runs/ag/bundle/R1/staged/links/LINKS.md` 新增条目**（L4 PASS 后由 `ag/` 分支落盘）：
  ```text
  LINK|bundle-worker-data|worker|bundle|LINKED|-|U1-bundle-R1 D9：对齐 contracts/ENDPOINTS.md v3.5，经 SpaceVanta.api.get('bundle', …) 只读调用 GET /bundle/pool?count=6（p50 1007.5ms，3组套装×6格=18真实商品）与 /bundle/offer?count=6（p50 38.0ms），实时驱动 bay_1..bay_6 挂载（min.y=0）；>3s(3001ms中止)/503/畸形/CORS/未配置全静默回退 V-P5；CORS 放行 https://spacevanta.com
  ```

### 1.3 `scripts/links_check.py` 输出结果
- 当前 `ag-u/bundle-U1` 全闸输出：`OK: links passed`
- 对 `staged/links/LINKS.md` 在临时 `ag/` 分支执行原版 `scripts/links_check.py` 输出（`u-runs/ag/bundle/R1/gates/links_check_staged.txt`）：
  ```text
  OK: links passed
  ```

---

## 二、实机动态驱动与耗时

### 2.1 实机连通状态与 HTTP 响应耗时（`Origin: https://spacevanta.com`，只读 GET）
| 接口路径 | 采样次数 | HTTP 状态 | min (ms) | p50 (ms) | p95 (ms) | max (ms) | mean (ms) | CORS (`ACAO`) | `Cache-Control` | 返回摘要 |
|---|---:|---|---:|---:|---:|---:|---:|---|---|---|
| `GET /` | 10 | **200** | 34.9 | **53.1** | 204.2 | 204.2 | 66.4 | — | — | `BUNDLE-WORKER-010K`, `db:true` |
| `GET /bundle/pool?count=6` | 5 | **200** | 995.3 | **1007.5** | 1390.1 | 1390.1 | 1083.2 | `https://spacevanta.com` | `public, max-age=60, stale-while-revalidate=120` | 8,511 B；3 组实时套装 × 6 商品 = 18 商品 |
| `GET /bundle/offer?count=6` | 5 | **200** | 35.0 | **38.0** | 51.2 | 51.2 | 41.9 | `https://spacevanta.com` | `no-store` | 375 B；周期 `01`，3 档折扣码（`SV-01-B1-3/4/6`，3%/5%/7%） |
| `GET /bundle/featured` | 5 | **200** | 1160.2 | **1168.0** | 1192.3 | 1192.3 | 1173.5 | `https://spacevanta.com` | `public, max-age=30, stale-while-revalidate=60` | 2,056 B；`Coffee & Breakfast Rituals` |
| `GET /bundle/set?collection=12277697814247571530271170&count=6` | 5 | **200** | 977.1 | **985.5** | 988.8 | 988.8 | 983.0 | `https://spacevanta.com` | `public, max-age=30, stale-while-revalidate=60` | 2,719 B；6 商品 |

### 2.2 真实数据驱动 `bay_1..bay_6` 3D 挂载与面板同步（headless Chrome + `sv-core.js` + `bundleWorkerBayFeed.mjs` + `bayAutoMountAdapter.mjs` + vendor Three.js r187）
| 场景（实时套装） | 状态 | HTTP 耗时 | 含 GLB 挂载总耗时 | 3D 挂载数 | 6 格 `min.y`（mm 贴底精度） | 面板同步（套装名 + 实时折扣码 + 6 项列表） | 页面异常 |
|---|---|---:|---:|---:|---|---|---:|
| **A2 · Set 0**：`Coffee & Breakfast Rituals` | `live_6_of_6` | 1201 ms | 1288 ms | **6 / 6** | `[0, 0, 0, 0, 0, 0]` | 同步显示 `Coffee & Breakfast Rituals · 6/6 bays · 7% off (SV-01-B1-6)` + 6 商品 | 0 |
| **A3 · Set 1**：`Crafted Treats & Wholesome Snacks` | `live_6_of_6` | 994 ms | 1078 ms | **6 / 6** | `[0, 0, 0, 0, 0, 0]` | 同步显示 `Crafted Treats & Wholesome Snacks · 6/6 bays · 7% off (SV-01-B1-6)` + 6 商品 | 0 |
| **A4 · Set 2**：`Everyday Essentials` | `live_6_of_6` | 998 ms | 1093 ms | **6 / 6** | `[0, 0, 0, 0, 0, 0]` | 同步显示 `Everyday Essentials · 6/6 bays · 7% off (SV-01-B1-6)` + 6 商品 | 0 |

**Set 0（`Coffee & Breakfast Rituals`）实机拉取并驱动 `bay_1..bay_6` 的 6 款真实商品明细**：
- `bay_1`：`16077807139069899588741170` · Blue Rhapsody Ethiopian Gesha Coffee
- `bay_2`：`16077605699502475857951170` · Lingnan Lychee Honey 500 g
- `bay_3`：`16076083236073161415031170` · High-Fibre Oat Bran Sachets (10 × 40 g)
- `bay_4`：`16076259261661764230551170` · Organic Peruvian Specialty Coffee Beans
- `bay_5`：`16075820943189630481391170` · TURTUR Arabica Espresso Concentrate Sticks
- `bay_6`：`16075913544767088082871170` · Butter Millefeuille Cookies 128 g

> **透明说明（如实记录）**：
> 1. `BUNDLE-WORKER-010K` 当前商品项返回 Shopline 字段（`id/title/image/url/variantId/available/mode/options`），暂不含 `glb`/`mProtoId` 字段；3D 挂载目前按同目录 `MODEL_MANIFEST.json` 动态清单映射，待 Worker 补字段后直读。
> 2. 主干新版 `web/public/sv-dna/sv-core.js` 未把 `data-models-base` 挂到 `SV.config.modelsBase`，驱动已兼容从 `[data-sv-dna]` 回读。

---

## 三、异常与超时静默降级实测

| 场景 | 触发条件 | 最终状态 | HTTP 耗时 | V-P5 海报显示 | 白屏 | 含 `undefined`/`null` | 含残缺分隔符 `· ·` | 页面异常 |
|---|---|---|---:|---|---|---|---|---:|
| **A1** 非生产源直连 Worker | `127.0.0.1` → Worker（CORS 拦截） | `degraded_vp5` | 127 ms | ✅ 显示 | ✅ 无 | ✅ 无 | ✅ 无 | 0 |
| **C** 模拟 >3 s 超时 | 响应延迟 4500 ms | `degraded_vp5` | **3001 ms 中止** | ✅ 显示 | ✅ 无 | ✅ 无 | ✅ 无 | 0 |
| **D** 模拟 5xx | HTTP 503 `{"ok":false}` | `degraded_vp5` | 18 ms | ✅ 显示 | ✅ 无 | ✅ 无 | ✅ 无 | 0 |
| **E** 畸形响应 | HTTP 200 `<html>oops</html>` | `degraded_vp5` | 18 ms | ✅ 显示 | ✅ 无 | ✅ 无 | ✅ 无 | 0 |
| **F** 未配置端点 | `data-endpoint-bundle=""` | `degraded_vp5` | 0 ms（不发请求） | ✅ 显示 | ✅ 无 | ✅ 无 | ✅ 无 | 0 |

### `checkout*` 零触碰核验
```text
$ git diff --name-only origin/main...HEAD | grep -i checkout
(无输出 — 0 处触碰)
```
同时 `STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag-u/bundle-U1` 全闸通过（`protected-data.json`、`checkout*`、`web/`、`workers/` 零修改）。

SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D9
POOL: DIRECTIONS
TOKENS_USED: 64000
RESULT: 有结论·正向

# U1 运行记录 · D9（worker-bundle 实机连接：bundle Worker → bay_1..bay_6 实时挂载）

> **结论分级：PARTIAL（降级链路实机全绿；业务路由 404，等待正式 endpoints.json）。** 用户 2026-11-29 裁定：先完成其余方向，D9 记 PARTIAL，并提交 `change/CR-bundle-U1R1-D9-endpoints.md`。
> RESULT 记为「有结论·正向」，依据是：连接配置、只读传输、3 s 静默降级与"Worker 形状数据 → 6 格挂载"链路都拿到了实测结论。"Worker 实时商品数据 100% 驱动"这一条**尚未达成**，原因是业务路由在 Worker 上返回 404。这一点不作掩饰。

## 1. 方向假设与红线核对
- 假设：bundle Worker（已开放，`links/LINKS.md` 中 `bundle` 为 LINKED）经 endpoints 键名下发 6 格商品清单、SKU 映射、指派单池和跨池数据，前端零硬编码，只靠这些数据驱动 `bay_1..bay_6` 挂载。
- 红线：只读调用（GET；`bundle.quote` 是 POST，不调用）；不改 Worker 代码；`protected-data.json` 和 `checkout*` 零触碰；KV 五禁；驱动层永不抛错、不阻塞首屏、3 s 超时静默回退；零硬编码价格/SKU。

## 2. 沙箱产出
| 文件 | 说明 |
|---|---|
| `u-runs/ag/bundle/R1/D9/bundleWorkerBayFeed.mjs` | D9 驱动模块。经生产 `SpaceVanta.api.get('bundle', path, {locale,market,country})`（sv-core：GET、3000 ms abort、永不抛错）拉取，`planBaysFromWorker` 只从 Worker 数据生成 6 格计划，再交给 D3 `autoFitExternalSkuToBay` 挂载。**文件内零 SKU、零价格、零池字面量**；`safeJoin` 保证零 "undefined"、零 "· ·" |
| `u-runs/ag/bundle/R1/D9/endpoints.bundle.proposed.json` | 键名 → 路径映射（PROPOSED；仓库、Drive、Base 0.5.4 中均无 endpoints.json，路径取自 L3 段 5 CONTRACT） |
| `u-runs/ag/bundle/R1/D9/d9_live_report.json` | 实机 HTTP 采样 + 6 个浏览器场景的完整报告 |
| `u-runs/ag/bundle/R1/D9/worker_route_probe_2026-11-29T0206Z.log` | 首轮 curl 只读探测日志（31 条路径，全部 404；其中 11 条 >3 s） |
| `u-runs/ag/bundle/R1/_trial/D9/FIXTURE_assigned_pool.json` | **试验件**：契约形状的试验数据，**不是 Worker 返回**，L4 PASS 后清理 |
| `u-runs/ag/bundle/R1/staged/links/LINKS.md` | 待落盘：新增 `LINK\|bundle-worker-data\|worker\|bundle\|LINKED\|-\|…`；已在临时 `ag/` 分支上跑真实 `scripts/links_check.py`，结果 `OK: links passed`（`gates/links_check_staged.txt`） |

## 3. 实机实测（2026-11-29T02:23Z，云端 VM 出网，Origin=https://spacevanta.com）
| 项 | 结果 |
|---|---|
| Worker 根 `GET /` ×20 | 全部 **200**，`{"ok":true,"service":"space-vanta-bundle","version":"BUNDLE-WORKER-010K","db":true}`；**p50 32 ms / p95 145.5 ms / max 145.5 ms / mean 32.1 ms** |
| `bundle.resolve` → `GET api/bundle/pool` ×3 | **404** not-found；p50 213.3 ms |
| `bundle.rules` / `bundle.cross_pool`（同上 pool） | **404**；p50 23.4 / 17.9 ms |
| `bundle.assigned_pool` → `GET api/bundle/assigned-pool` | **404**；p50 32.6 ms |
| `bundle.curated_sets` → `GET api/bundle/cold-cards` | **404**；p50 32.4 ms |
| `bundle.quote`（POST） | 未调用（只读约束） |
| 首轮探测延迟尖峰 | 31 条中 11 条约 4.1 s（Worker 侧），生产中会被 3 s 中止并静默回退 |
| CORS | `access-control-allow-origin: https://spacevanta.com`（只放行生产源） |

## 4. 浏览器场景（headless Chrome，生产 sv-core.js + D9 模块 + D3 适配器 + vendor three r187）
| 场景 | 状态 | HTTP 耗时 | 挂载 | 海报 V-P5 | 白屏 / undefined / "· ·" / 页面异常 |
|---|---|---|---|---|---|
| A 实机 Worker（非生产源，CORS 拦截 + 404） | degraded_vp5 | 97 ms | 0 | 显示 | 0 / 0 / 0 / 0 |
| B 契约形状试验数据（_trial） | **live_6_of_6** | 12 ms（全链 61 ms） | **6/6**，6 格 `min.y = 0.00000` | 隐藏 | 0 / 0 / 0 / 0 |
| C 模拟 >3 s（4.5 s 响应） | degraded_vp5 | **3001 ms 中止** | 0 | 显示 | 0 / 0 / 0 / 0 |
| D HTTP 503 | degraded_vp5 | 14 ms | 0 | 显示 | 0 / 0 / 0 / 0 |
| E 200 但返回 HTML（畸形） | degraded_vp5 | 14 ms | 0 | 显示 | 0 / 0 / 0 / 0 |
| F 未配置 `sv_endpoint_bundle` | degraded_vp5 | 0 ms（不发请求） | 0 | 显示 | 0 / 0 / 0 / 0 |

## 5. 停止条件判定
- ✅ 实机连通状态、HTTP 耗时、>3 s 和 5xx 静默降级、零白屏、零 undefined、零 "· ·"：已如实记录（待落盘 `verify/ag/VERIFY_bundle.md`，见 `staged/verify/ag/VERIFY_bundle.md`）。
- ✅ `links_check.py`：全绿（在临时 ag/ 分支上对待落盘 LINKS.md 实跑）。
- ⏸ "Worker 返回 SKU 动态驱动 bay_1..6 挂载成功"：链路已用试验数据验证 6/6；**实时数据待正式路由**（CR-bundle-U1R1-D9-endpoints，R1）。
- 主题设置 `sv_endpoint_bundle` 目前为空（`links/LINKS.md` 原注）。正式接入时由 ag/ 分支在主题设置里填 Worker 基址（属网页配置，不改 Worker）。

## 6. U3 建议
- 建议批复：`批准 U3-D9（PARTIAL）`。收到 endpoints.json 后从 FOLLOWUP 池复跑 `run_d9_live`（预计 ≤15k），把场景 A 换成实时数据并改记 LIVE。

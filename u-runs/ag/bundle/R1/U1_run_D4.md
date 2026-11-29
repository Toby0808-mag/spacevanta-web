SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D4
POOL: DIRECTIONS
TOKENS_USED: 60000
RESULT: 有结论·正向

# U1 运行记录 · D4（Cloudflare 多后端存储热切换与超时 V-P5 熔断压测）

## 1. 方向假设与 E0 边界核对
- **目标**：验证 Workers Assets / R2 自定义域（`assets.spacevanta.com/m/bundle`）/ KV 配置指针三后端热切换无需修改全局调用层源码，并在超时、HTTP 503、断网场景下毫秒级触发 V-P5 本地 2D Poster 熔断。
- **E0 红线守卫**：严守 **KV 五禁**（价格、库存、运费、幂等键、订单绝不进 KV，全走 D1）；`checkout*` 与 `protected-data.json` 零触碰；支持 `?sv_kv=off` 优雅旁路。

## 2. 沙箱产出与实测压测结果
- 适配器原型：`u-runs/ag/bundle/R1/D4/storageBackendAdapter.mjs`
- 压测报告：`u-runs/ag/bundle/R1/D4/d4_multibackend_report.json`

| 压测场景 | 调用层代码改动 | 实测耗时 | 结果与头信息 | 判定 |
|---|---|---|---|---|
| 后端 1：Workers Assets | `0 行` | `33.58 ms` | `ok: true`, `108,144 B`, `Cache-Control: immutable`, `ETag` 命中 | PASS |
| 后端 2：R2 自定义域热切换 | `0 行`（仅切配置） | `14.52 ms` | `ok: true`, `108,144 B`, CORS + `ETag` 命中 | PASS |
| 后端 3：KV 指针 → R2 热切换 | `0 行`（仅切配置） | `9.51 ms` | `ok: true`, KV 仅存非商业资产指针与 SHA-256 | PASS |
| `?sv_kv=off` 开关旁路 | `0 行` | `3.91 ms` | 自动跳过 KV 直连 `workers_assets_kv_bypass` | PASS |
| 故障 1：响应超时（>600ms 阈值） | — | `605.55 ms` | 熔断触发 `L1_VP5`（`timeout_circuit_open`，零转圈零白屏） | PASS |
| 故障 2：HTTP 503 异常 | — | `5.60 ms` | 瞬时回退 `L1_VP5`（`http_503`） | PASS |
| 故障 3：完全断网 / 域名不可达 | — | `0.60 ms` | 瞬时回退 `L1_VP5`（`fetch failed`） | PASS |
| KV 五禁硬闸（6 类禁词压测） | — | — | `bundle_price_usd` / `sku_inventory_count` / `shipping_eta_us` / `cart_idempotency_key` / `order_12345` / `checkout_state` **6/6 抛出 `KvFiveBansViolationError` 拦截** | PASS |

## 3. 停止条件与 U3 建议
- 达到早停条件：「三后端切换均达首帧预算且断网/超时走 V-P5 即停」。
- **建议批复**：`批准 U3-D4`（正式落地时若涉及修改 `workers/` 路由，将严格按总协议 v3.0 §4 与 04 §6 先行提交 `requests/BACKEND/` 申请，不越权直改）。

## R1 增补 · 协议 v3.0+11/12/13（2026-11-29，方向单 D9 增补版）
- **实测默认 R2**（`https://assets.spacevanta.com/`）：31 个登记键只读 GET，**1 个 200 / 30 个 404**。`m/bundle/child/lod0/Child_Tray.glb` 能取到，但**是旧版**（46,416 B ≠ 主干 154,996 B）。CORS 只放行 `https://spacevanta.com`；Content-Type 是 octet-stream。`r2.dev` 0 处。证据 `D4/d4_r2_live_report.json`。
- **links/LINKS.md**：待落盘稿新增 `bundle-models-child-tray`（model, LINKED），真实 `links_check.py` 通过（`gates/links_check_staged.txt`）。
- 上传由用户执行（协议 11 §6）；改 Content-Type 走 `requests/CFOPS/`（未执行任何 CF 操作）。早停条件中「默认 R2 路由实测」已拿到结论（负向事实：内容陈旧或缺失），降级实测通过。证据：`gates/gate_A_model_gate.txt`、`gates/gate_B_gltf_validator_after_fix.json`、`gates/gate_C_dual_engine.json`；汇总见 `staged/verify/ag/VERIFY_bundle.md`。

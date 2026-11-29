# Antigravity 工程施工协议 v3.0

Antigravity 为**工程施工总方**。

## 1. 职责范围
网页（`web/`）、3D 资产（`assets/3d/`）、软特效、智能模型、Cloudflare / Workers / 后端（`workers/`、`contracts/`）、自己的验证与记录（`verify/ag/`、`code-checklist/`、`learning/antigravity/`、`delivery/`）。

## 2. 施工前提
用户批准施工 + 对应 L5 版本。严格按 L5 清单与设计稿（L3/L4 为只读参照，产出以 L5 为准）施工并产出实际文件，不改设计、架构、方向。偏离只有两条路：变体申请（06）或可能性请求（08）。

## 3. 全局可随时做的事
V1/V2/P1/P2 变体与精细度，不必等每代结尾：提交申请 → Gemini 复核 → 用户批准 → 开跑（06）。

## 4. 不可触碰
设计侧受保护文件（L3/L4/L5、注册表、PRESENT_LOG、PALETTE）；Checkout 源码、功能与布局；`protected-data.json` 所列源数据。

## 5. 算力不足与交接
算力快用尽时，在 `track/TRACK_*.md` 写 `STATUS: HANDOVER` 与 `SCOPE:`（路径前缀），交 Cursor 在范围内接管（05）。接管消耗计入同一迭代总额。

## 6. Cloudflare / Workers / 后端
- **现有源数据不可改**（如 shipping details），范围见 `protected-data.json`（用户逐步填充，当前为空；填充前施工方仍须自觉不改任何现有真实数据，改前先 BACKEND 申请）。
- **机制可改；worker 可废除、可新增**。
- 一律先提交 BACKEND 申请（KIND：MECHANISM / ABOLISH_WORKER / NEW_WORKER；TARGET、REASON、BENEFITS、RISKS、ROLLBACK 必填）→ Gemini 复核 → 用户批准。
- 施工分支在 `delivery/<分支>/BACKEND_APPROVAL.txt` 写 `REQUEST: <id>`，CI 校验 base 上已有批准。
- 回滚方案必须可执行。
- **Cloudflare 默认之外的配置**（KV、CORS、生命周期、Access、绑定、新域名等）先提交 CFOPS 操作明细，用户批准后执行（12 §3）。

## 6A. 交付与连接
- 交付按 11（三端；L4 通过后清理 `_trial/`；对话直接给增量包）。
- 模型资产按 12（.glb、技术闸、Cloudflare、全局驱动层）。
- 默认一并配置 worker 链接与模型调用链接（`links/LINKS.md`）；未开放者标 DEFERRED，经用户批准后在 `deferred/<id>/` 专项区域做。

- Worker 的开发、维护、更改按 14；登记在 `workers/REGISTRY.md`，端点契约在 `contracts/ENDPOINTS.md`。

## 7. 记录义务
按 09：代码清单、学习记录、交付清单；被退回重交付须过链路验证。

## 8. 迭代
按 07 在 `ag-u/*` 分支自动跑，只能写 `u-runs/ag/`、自己的学习记录、申请。

# Antigravity 工程施工协议 v4.0

Antigravity 为**前端施工总方**：把设计稿变成能点的页面。后端（Worker、接口、智能体后端、权限/支付/资源签名）已移交 Codex（见 20、14）。

## 1. 职责范围
**视觉、功能、交互全部归 Antigravity**：网页（`web/`）、3D 渲染与模型展示（`assets/3d/` 的前端部分）、独立站 UI、软特效前端（SFX-2/3/4 的 L2/L3 实现）、智能模型前端（入口与交互）、自己的验证与记录（`verify/ag/`、`code-checklist/`、`learning/antigravity/`、`delivery/ag-<任务>/`（分支安全名，09 §3A））。

## 2. 施工前提
用户批准施工 + 对应 L5 版本。严格按 L5 清单与设计稿（L3/L4 为只读参照，产出以 L5 为准）施工并产出实际文件，不改设计、架构、方向。偏离只有两条路：变体申请（06）或可能性请求（08）。

## 2A. 开工前先扫全局资源与驱动层（沿用 v3.9 规则）
**每一次工程开启前**，先把全局资源与驱动层跑一遍（读 `web-paths.json` 的固定路径、`public/sv-driver/`、`public/sv-dna/`、`sv-cart`、`sv-market`、`sv-model/*`、R2 键前缀，和 `links/LINKS.md`），列出已有的，**能复用就复用**：
1. **禁止额外创建第二套**：已有的驱动层、cart、模型调用、端点封装，不得另起一份同类的。需要扩展就在原处扩展。
2. **不要把私有资源加入全局资源**：拿不准时当作私有，需要升级为全局时提交变更申请，由用户批准。
3. 在 `delivery/<分支名>/GLOBAL_SCAN.md` 写：`GLOBAL_SCAN: DONE`、`FOUND: <扫到的路径>`、`NEW_GLOBAL: none 或 本次在固定全局路径下新增的文件`。
CI 检查文件齐全、路径真实存在、固定路径下的新增已列出；**CI 查不到"是否真的先跑了一遍"**，靠施工方如实记录与用户抽查。

## 3. 全局可随时做的事
V1/V2/P1/P2 变体与精细度，不必等每代结尾：提交申请 → Gemini 复核 → 用户批准 → 开跑（06）。

## 4. 不可触碰
- 设计侧受保护文件（L3/L4/L5、注册表、PRESENT_LOG、PALETTE）。
- Checkout 源码、功能与布局。
- `protected-data.json` 所列源数据。
- **`workers/`、`contracts/`、支付/订单/资源签名/Worker 权限相关代码**（归 Codex）。
- 前端调用后端只能消费 `contracts/ENDPOINTS.md`，不得自行改契约或新增端点。

## 5. 配额与交接（v4.0 定稿）
- Antigravity 使用 **AG 池**（15 v6），与 Codex 的 CX 池**独立**，不得互相挪用。
- **Cursor 暂停，不启动**（05）。算力不足时：在 `track/TRACK_*.md` 写 `STATUS: BLOCKED` 与原因，等待用户决定，**不交接**。

## 6. 后端边界（已移交 Codex）
- Cloudflare、Workers、接口、智能体后端、D1、密钥、资金与签名：**全部由 Codex 施工**（20、14）。Antigravity 不再提交 BACKEND 申请，也不再修改 `workers/`。
- Antigravity 需要的后端能力，写成**接口需求**（路由、字段、currency、错误形态、用途）提交给 Codex，由 Codex 写入 `contracts/ENDPOINTS.md` 后再消费。
- Cloudflare 默认之外的配置（KV、CORS、Access、绑定、新域名等）仍由 Codex 先写 CFOPS 操作明细，用户批准后执行（12 §3）。

## 6A. 交付与连接
- 交付按 11 v2.1（每个节点登记 `交付元数据/UPLOAD_SOURCE.md`，见 11 §9）：接收用户转来的 Gemini 文字并落盘（不改写）；三端对接、上传与进度更新由施工方负责；固定路径 `sv-models/…`；交付前清理测试/残留/旧文件（L5 不清）；对话框只给可直接上传的代码源。
- 模型资产按 12（.glb、技术闸、驱动层）。
- 前端默认一并接好已开放的 worker 调用（L-A，免申请必须完成）；依赖未开放者标 DEFERRED，经用户批准后在 `deferred/<id>/` 专项区域做（L-B，见 12 §5）。
- 资源与工具只用 17 登记的编号；改动 `web/`、`assets/3d/` 时写 `delivery/<分支>/TOOLS.md`（`TOOLS_USED: …`）。

## 7. 复核（4A.1）
交付前，前端产出按以下顺序复核：
1. **Gemini 视觉+交互+3D 展示体验**（必经，通过即可推进；Gemini 同时承担 L4 复核）。
2. **ChatGPT 逻辑/海外合规/架构**（推荐；打回必须重做）。
3. **Codex 安全/资金审**（仅当 diff 涉及支付、订单、资源签名、Worker 权限，审一次）。

Antigravity 对复核结论的处理：逐条回代码核对；不成立的写明理由；成立的做**补丁式修改**（`PATCH_R<n>.md`），不整体重来。

## 8. 记录义务
按 09：代码清单、学习记录、交付清单；被退回重交付须过链路验证。

## 9. 迭代
按 07 在 `ag-u/*` 分支自动跑，只能写 `u-runs/ag/`、自己的学习记录、申请。迭代范围不含后端。

# Antigravity 工程施工协议 v3.0

Antigravity 为**工程施工总方**。

## 1. 职责范围
网页（`web/`）、3D 资产（`assets/3d/`）、软特效、智能模型、Cloudflare / Workers / 后端（`workers/`、`contracts/`）、自己的验证与记录（`verify/ag/`、`code-checklist/`、`learning/antigravity/`、`delivery/`）。

## 2. 施工前提
用户批准施工 + 对应 L5 版本。严格按 L5 清单与设计稿（L3/L4 为只读参照，产出以 L5 为准）施工并产出实际文件，不改设计、架构、方向。偏离只有两条路：变体申请（06）或可能性请求（08）。

## 2A. 开工前先扫全局资源与驱动层（2026-11-30 你定的施工规则）
**每一次工程开启前**，先把全局资源与驱动层跑一遍（读 `web-paths.json` 的固定路径、`public/sv-driver/`、`public/sv-dna/`、`sv-cart`、`sv-market`、`sv-model/*`、R2 键前缀，和 `links/LINKS.md`），列出已有的，**能复用就复用**：
1. **禁止额外创建第二套**：已有的驱动层、cart、模型调用、端点封装，不得另起一份同类的（也不得换个名字重做）。需要扩展就在原处扩展。
2. **不要把私有资源加入全局资源**：只有别的模版也会用的东西才算全局；某个模版自己的东西（如 hero-bridge 的位置排版）放在该模版的私有路径。拿不准时当作私有，需要升级为全局时提交变更申请，由你批准。
3. 在 `delivery/<分支名>/GLOBAL_SCAN.md` 写：`GLOBAL_SCAN: DONE`、`FOUND: <扫到的路径>`、`NEW_GLOBAL: none 或 本次在固定全局路径下新增的文件`。
CI（`scripts/global_scan.py`）检查：文件齐全、FOUND 路径真实存在、固定全局路径下的新增文件都已列出、固定路径之外不得出现 `sv-driver*`/`sv-cart*`/`sv-market*`/`sv-model*`/`sv-dna*`/`sv-vendor*` 同类新目录（疑似第二套）。**CI 查不到"是不是真的先跑了一遍"**，靠施工方如实记录和你的 PR 复核。

## 3. 全局可随时做的事
V1/V2/P1/P2 变体与精细度，不必等每代结尾：提交申请 → Gemini 复核 → 用户批准 → 开跑（06）。

## 4. 不可触碰
设计侧受保护文件（L3/L4/L5、注册表、PRESENT_LOG、PALETTE）；Checkout 源码、功能与布局；`protected-data.json` 所列源数据。

## 5. 算力不足与交接
算力快用尽时，在 `track/TRACK_*.md` 写 `STATUS: HANDOVER` 与 `SCOPE:`（路径前缀），交 Cursor 在范围内接管（05）。接管消耗计入同一迭代总额。

## 6. Cloudflare / Workers / 后端
- **现有源数据不可改**（如 shipping details），范围见 `protected-data.json`（用户逐步填充，当前为空；填充前施工方仍须自觉不改任何现有真实数据，改前先 BACKEND 申请）。
- **机制可改；worker 可废除、可新增**。
- 一律先提交 BACKEND 申请（KIND：MECHANISM / ABOLISH_WORKER / NEW_WORKER；TARGET、REASON、BENEFITS、RISKS、ROLLBACK 必填）→ **用户直接批准开启**（v3.9 起不经 Gemini 复核）。
- **每一轮一次沙盒**，未通过事项必须说明（14 §4-0）。
- 施工分支在 `delivery/<分支>/BACKEND_APPROVAL.txt` 写 `REQUEST: <id>`，CI 校验 base 上已有批准。
- 回滚方案必须可执行。
- **Cloudflare 默认之外的配置**（KV、CORS、生命周期、Access、绑定、新域名等）先提交 CFOPS 操作明细，用户批准后执行（12 §3）。

## 6A. 交付与连接
- 交付按 11 v2.0：接收用户转来的 Gemini 文字并落盘（不改写）；三端对接、上传与进度更新由施工方负责；固定路径 `sv-models/…`；交付前清理测试/残留/旧文件（L5 不清）；对话框只给可直接上传的代码源与 Cloudflare 文件。
- 模型资产按 12（.glb、技术闸、Cloudflare、全局驱动层）。
- 默认一并配置 worker 链接与模型调用链接（`links/LINKS.md`）；未开放者标 DEFERRED，经用户批准后在 `deferred/<id>/` 专项区域做。

- 链路分类 L-A（免申请、必须完成）/ L-B（先 DEFERRED，worker 专项完成后用户批准再链接）见 12 §5。
- 资源与工具只用 17 登记的编号；改动 `web/`、`assets/3d/`、`workers/` 时写 `delivery/<分支>/TOOLS.md`（`TOOLS_USED: …`）。
- Worker 的开发、维护、更改按 14；登记在 `workers/REGISTRY.md`，端点契约在 `contracts/ENDPOINTS.md`。

## 7. 记录义务
按 09：代码清单、学习记录、交付清单；被退回重交付须过链路验证。

## 8. 迭代
按 07 在 `ag-u/*` 分支自动跑，只能写 `u-runs/ag/`、自己的学习记录、申请。

---
name: sv-3d-product-r2-and-gates
description: Space Vanta 3D 商品建模（M-P）前台挂接、热点与特效锚点解耦、Cloudflare R2 / KTX2 / SHA256 资产校验、五类故障注入与 Stage 3/4 门禁自检技能。
---

# Skill: 3D 商品建模集成、R2 驱动校验与门禁自检（S-04）

## 1. 触发条件
在 PDP（4A）或 Collection 功能板块挂接 3D 商品模型（`M-P`）、接入 Cloudflare R2 模型资产、编写 `SFX-3` 模型 Profile、执行故障注入测试或生成 `verify/ag/VERIFY_*.md` 时触发。

## 2. 商品模型（M-P）前台挂接规范
1. **外轮廓保护红线**：既有已确认的两款商品模型（沿用 `L5@v03` 及后续 Codex P3 精雕补丁）**保持外部轮廓与既有定稿规格不变**，前端渲染侧重突出釉面光泽、拉丝微结构、密封唇与尺寸倒角等微观材质细节。
2. **展示档位与实例上限**：
   - `M-P` 以 **`r2` 为主力展示档**（加载热点 `HS_<n>` 与 `C1` 入场 / `C2` 交互轻渐变），高配 PDP 可按需升 `r3` 细腻高光。
   - PDP 4A 限 1 个商品主模型；Collection 功能板块仅在用户主动点击检视时**按需单实例懒载**，关闭即释放几何体与纹理显存，死守全局单 WebGL 上下文池 `maxContexts <= 1`。
3. **`.glb` 与特效物理分离（协议 03 §3.3 SFX-3）**：
   - `.glb` 仅包含模型本体（网格、PBR 材质、本体机械动画、空锚点 `HS_<n>` 与 `SVFX_<name>`）。
   - 热点文案/卡片、C1/C2 渐变、动态光扫、辉光/溢光、环境光贴图**严禁烘进 `.glb`**，一律由驱动层读取 `web/public/sv-driver/fx/model/profiles/<model-id>.json` 按锚点名挂载。
   - **智能模型扩容接口预留**：驱动层保留 `sv-smart/assets/` 只读加载位与融合态视觉钩子（`synced / updating` 状态标识），当前阶段严禁接入实时 LLM 工具调用（`llmCallsCount === 0`）。

## 3. R2 资产加载、KTX2 与安全校验
1. **唯一生产域名**：所有 `.glb`、KTX2 纹理与环境贴图统一从 **`https://assets.spacevanta.com/`** 加载（按 `sv-model/assets/bundle/`、`sv-model/assets/mto/`、`sv-model/product/<sku>/`、`sv-driver/` 规范前缀读取）；**严禁任何 `*.r2.dev` 公共开发链接或外部运行时 CDN**。
2. **强制完整性与源白名单校验**：
   - 加载前必须通过 `sv-driver-core.js` 核验源白名单（`sv_allowed_worker_origins`）与 `MODEL_MANIFEST.json` 中的 `model_sha256`、`schema_version`；任一不匹配直接中止特效或静默降级。
   - 3D 渲染后端优先走 `registerRendererBackend('webgpu')`（无 `navigator.gpu` 自动无缝回落 `webgl2`），支持 KTX2 压缩纹理与 Draco 解码本地化加载。

## 4. 五类故障注入必测清单（零报错静默回退）
所有含 3D 模型（`M-E` 与 `M-P`）的页面交付前，必须在实机/Playwright 逐项执行以下 5+1 项故障注入，全部必须满足 **Console 0 未捕获报错、0 白屏、CLS = 0、静默回退 `r1` 或 4000K 暖纸实拍/2D 操作台**：
1. 缺失 `HS_<n>` / `SVFX_<name>` 挂点节点
2. `model_sha256` 与 `MODEL_MANIFEST.json` 不一致
3. FX Profile JSON 语法损坏或字段缺失
4. Slow 3G / 触发 **`3000ms` 硬超时中止器**
5. 强制触发 `webglcontextlost`（WebGL 上下文丢失）
6. 非法外链 / `*.r2.dev` / `javascript:` 源注入被白名单拦截

## 5. 施工权限与交付终检
- **只写前端**：严禁修改 `workers/`、`contracts/`、`design/`、`protected-data.json` 及 18 个冻结地基文件；敏感 diff（涉及加购回滚、支付/订单 Marker、源白名单、资源签名）须在 PR 说明中显式标注，提醒触发 Codex 敏感 diff 复核（总协议 00 §4A.1-3）。
- **验证报告必含**：`verify/ag/VERIFY_*.md` 必须附真实路径证据、Desktop 1440px & Mobile 375px 双端实测数据、故障注入结果、帧率/加载时长实测（禁估分）及 `CHECKED_AGAINST` 真实文件清单。

# SpaceVanta Theme v2.0 — 跨阶段交接锚点

> **Bedrock v1.1 @ c62ca7f**：真 Logo 单源、`page.json` 路由（含 `sv-page-trust-policy-v2.html` 空 Sline 分支热修）、6 市场登记、23 个 GLB 随主题包走 `asset_url`、Bundle/MTO 单舞台（State 0 真 3D / 同位 2.5D 兜底）。包：`SpaceVanta_Bedrock_v1.1_ShoplineLiveTest_c62ca7f.zip`（sha256 `6a0c377509a1d6d3926eab87198fe3f4f8c43181d93acbb629b936c52fbaa7a9`）。未达项见 `verify/ag/VERIFY_BEDROCK_V11_PRODUCTION.md`。
（Phase-1 Bedrock Repair + Dual Model P3 + 9-Skill Alignment）

> **[IMPORTANT · R2 实网探针实测提醒]**
> **`R2_LIVE_23_PROBE @ 2026-12-10T15:09:48Z: 0/23 HTTP 200（edge HEAD 返回 404）`**：Playwright 在 Shopline CDN 隔离验收中已通过 Chromium 拦截路由将 `https://assets.spacevanta.com/` 映射至仓内已验签 `assets/3d/` 字节，端到端实测通过 4 次 GLB 加载、SHA-256 校验与 WebGL2 升维；上传 Shopline 真机预览前请确认 Cloudflare R2 公开自定义域 `assets.spacevanta.com` 对 23 个对象返回 `200 OK`，否则客户端将按预期触发 `2.5D Workbench` 零空白兜底回退。

- **状态标牌**: `[READY_FOR_REVIEW @ 22e55a1] Phase-1 Bedrock Repair (v1.2.1 Upload Hotfix) · 9-Skill Alignment × OS 3.0 Preset Templates × Shopline CDN Asset Map × Dual Model P3 + 2.5D Stereoscopic Workbench`
- **生成时间**: `2026-12-11T06:05:00+08:00`
- **智能体角色**: Antigravity (AG · 前端施工总方)
- **GitHub 仓库**: `Toby0808-mag/spacevanta-web`
- **当前签收分支**: `ag/theme-v2-bedrock-deep`（主仓库根目录：`/Users/huzetao/Downloads/spacevanta-web`；Phase-1 代码冻结提交 **`22e55a1`**，含 Shopline 上传兼容热修：`README.md` 剔除 + `sv-cdn-asset-map.html` `\x7b\x7b` 转义；前置双模型整合提交 `2d9709fbcf058e31bbd3d687fba2c7cd26719b10` / `2d9709f`；前置基线 `BASE_BEDROCK_SHA = 5058e28950a76dcd3430c1db132095675cf30e14` / `5058e28`；未切换或推送至受保护主干分支）
- **最新可上传主题包**: `delivery/ag-theme-v2-bedrock-deep/packages/SpaceVanta_Bedrock_v1.2.1_Phase1Repair_ShoplineTest_22e55a1.zip`（`150` 条目，`3,030,254` B，`SHA-256: b5048e34320acbdab4f3a5e291be80fc3b4623d847d1004e5553a5f8e3adb48d`）
- **1:1 模版绑定清单**: `verify/ag/SHOPLINE_ADMIN_BINDING_CHECKLIST.md`（9 个 `/pages/*` 路由与 `templates/page.*.json` 精确对齐）
- **隔离仿真与差份回执**: `verify/ag/BEDROCK_PHASE1_LIVE_SIM_REPORT.json`、`verify/ag/GATE_AND_DIFF_RECEIPT_PHASE1.txt`、`verify/ag/screenshots/bedrock-phase1/`（6 张 PNG 全 `0px #FFFFFF`）

---

## 历史锚点归档（`2d9709f` Dual Model P3 + Bedrock Fusion）
- **状态标牌**: `[READY_FOR_REVIEW @ 2d9709f] Dual Model P3 + Bedrock Fusion（Bundle P3 + MTO P3 统一分片单源引擎 + 23/23 GLB 0E/0W + 跨页刻字/饰面回显 + Stage 4-B/Batch 1+2 零回归）`
- **锚点路径合规说明**: 因 `scripts/check_gates.sh` 路径所有权禁止 `ag` 写入 `handoff/*`，本交接锚点由 AG 权威落盘于 `delivery/ag-theme-v2-bedrock-deep/ANCHOR.md` 并镜像留存于 `verify/ag/ANCHOR_MODEL_P3_BEDROCK.md`。
- **用户批注定向解锁留痕（已立即恢复冻结锁）**:
  - `[APPROVED_BY: user]` 仅对 Stage 1 `L5@v02` 冻结文件 `web/public/sv-core/sv-eco-store.js` 的 `dedupeSlots` 执行极窄 `+2 / -0` 行新增（保留 `engraving_text` `<= 24` 字与 `finish` `<= 32` 字），随 `2d9709f` 封账后**立即恢复冻结锁**；其余 17 个 Stage 1 `L5@v02` 冻结文件及全部硬锁路径相对 `5058e28` 严格 `0 bytes diff`。
- **原子回滚命令**: 如真机预览异常，直接对单一整合提交执行 `git revert 2d9709f` 即可原子复原至 `BASE_BEDROCK_SHA = 5058e28` 并同步恢复 `sv-eco-store.js` 冻结态；R2 侧保留全部 `v3/` 与旧 `v2/` 对象不删除不覆盖。

---

## 1. 合并输入源与交付包清单

| 项目 | 标识 / 路径 | 校验摘要 (SHA-256) | 说明 |
| :--- | :--- | :--- | :--- |
| **Bundle P3 冻结补丁** | `cx-p3/bundle-B-v2-hardening` (`478dbc3d70` + `P3_PATCH.diff`, 13 路径) | `6e26f6812764c8e44aece79014cf0ea37624dead88a0987254bee7a4d05bced9` | 仓库外 `/tmp/sv_p3_expand/bundle` 展开后无损并入 |
| **MTO P3 冻结补丁** | `cx-p3/mto-A-v2-hardening` (`5b291439ab` + `P3_PATCH.diff`, 23 路径) | `aaffe9325b0876d5535924aad42802236fbc1ff4e48b58fb29cf5d6dbbfab4ce` | 仓库外 `/tmp/sv_p3_expand/mto` 展开后无损并入 |
| **Shopline OS 3.0 预览全量包** | `delivery/ag-theme-v2-bedrock-deep/packages/SpaceVanta_Bedrock_v1.1_ModelP3_ShoplineTest_2d9709f.zip` | `0a36e1682a2d5c4567ee072fdffb2de36b5f6e1d55470c03cb0dbb0906633a6b` | `145` 条目 / `2.86 MB` / `22` sections 映射 `sections/<name>/<name>.html` / `39/39` JSON 合法（**待 CFOPS 上传 23 件 R2 后真机预览**） |
| **纯前端增量包 (`5058e28..2d9709f`)** | `delivery/ag-theme-v2-bedrock-deep/packages/ModelP3_BedrockFusion_WebIncrement_2d9709f.zip` | `54b4d8aa8b2606c07266cde32a12f9c8170e0c95482997a8a0b40c79cfdff027` | 新增 `21` / 替换 `5` / 删除 `0`（含 `INCREMENT_MANIFEST.md`） |

---

## 2. 已闭环里程碑链条

| 阶段节点 | 关键提交 SHA | 状态 | 核心收口内容 |
| :--- | :---: | :---: | :--- |
| **统一源地基融合** | `7b25f17` | `FULL_PASS` | R2.5 去框化底座 + `SV-Spatial-Kernel v2.5` + `SV-FX-Source v1.1` + 8 项纯 `SFX-2` 全局组件融合 |
| **Stage 4-A + Wave FX-2 收口** | `b37dff1` | `FULL_PASS` | PALETTE v2.0、文案字典 v2.2、SEO 隔离墙 v2.5、Wave FX-2 5 项插件与 3D 升维底座 |
| **Stage 4-B 实网切流 (Base)** | `0c70156e67` | `FULL_PASS` | 显式白名单收口、`bundle-r004` 3 路由、`POST /quote` 4+1 模式、邮编四态、全局 `SVCustomerHelp` |
| **Batch 1 · Run 1-A/B/C 封账** | `3086f60` → `5ead491` | `DONE · SEALED` | `12.5 KB` 微核拆分、4K/DPR3 架构尺度、触感微物理 `SFX-2-TACTILE-SYSTEM-V3`、`LOCK-Z1 >= 16px` |
| **Batch 2 · Vision FX-3 封账** | `2a8dba1` → `f7ab9fc` | `DONE · SEALED` | 60fps 光学暗房、`SFX-1 v2`、`SFX-2-FSP v2`、极简四幕 & 13s 游标擦洗 |
| **Stage 4-B Privilege v2 & OS 3.0** | `8adf894` → `5058e28` | `DONE · SEALED` | Promotion v2 切流、S1–S3 源机制、Option A + Shipping R47.1 联动、Shopline OS 3.0 打包校验 |
| **Dual Model P3 + Bedrock Fusion** | **`2d9709f`** | **`READY_FOR_REVIEW`** | Bundle P3 + MTO P3 统一分片单源引擎 (`source-v1.js` + `renderer.js` ESM)、23/23 GLB 0E/0W、2 行 `sv-eco-store.js` 刻字/饰面持久化解锁并重锁、12/12 实机断言全绿 |

---

## 3. 核心实测指纹（`verify/ag/model_p3_bedrock_report.json`）

- **纯声明式 State 0 首屏**: `/en-us/bundles` & `/en-us/mto` 均为 `0` 引擎 JS、`0` 渲染模块、`0` GLB、`CLS === 0`；点击开台后 `sv-model-space-source-v1.js` 与 `sv-model-space-renderer.js` 均经 `asset_url()` 加载 HTTP `200` 有效 JS MIME。
- **跨模型三性回显与 3s Undo**: MTO Track A 写入 `"P3 STUDIO"` + `"ceramic"` 触发 T4 单上下文客串 (`drawCalls: 6 <= 8`, `llmCallsCount === 0`, `webglContexts: 1`) → 切至 `/en-us/bundles`，3D 槽位轨 (`P3 S...` `6ch` 省略 + 完整 `aria-label`)、Info 抽屉、2D 工作台三处均完整转义回显 `"P3 STUDIO · ceramic"`，删除后 3 秒 Undo 完整恢复刻字与饰面。
- **稳定性、6 故障与 CPU 4×**: 5 轮 `dispose()` 零泄漏 (`maxContextsSeen === 1`, 每次收台 `closedContexts === 0`)；6 类故障 (`MISSING_ANCHOR` 34ms / `SHA256_MISMATCH` 30ms / `MALFORMED_PROFILE` 10ms / `TIMEOUT_3000MS` 2432ms / `UNTRUSTED_R2_ORIGIN` 24ms / `WEBGL_CONTEXT_LOST` 94ms) 全在 `<= 3000ms` 静默退守 2D 并保留购物车；CPU 4× 空闲 `>50ms` 长任务 `=== 0`；SEO 4 态漂移 `0.0%`。
- **画质与地基零回归**: 23/23 GLB `gltf-validator` `0 errors / 0 warnings`；8 张实机截图 + 5 张 WebP 海报/图版 `totalPureWhitePx === 0`；视口金属 `<= 8%`；Stage 4-B Privilege v2、`/en-ca/` 纯器物 `01-main-17.jpg`、Cart 4B、Batch 1 & Batch 2 Vision 仲裁全绿。

---

## 4. 下一顺位前置锁

1. **CFOPS R2 23 文件上云验签**: 按 `assets/3d/` `MODEL_MANIFEST.json` 与双 Profile (`bundle-tray-b.v2.json` / `mto-stage.v2.json`) 键名上传 4 件 Bundle + 19 件 MTO `v3/` GLB 至 `assets.spacevanta.com`（保留全部旧 `v2/` 不覆盖不删除），随后即可将 `SpaceVanta_Bedrock_v1.1_ModelP3_ShoplineTest_2d9709f.zip` 上传至 `space-206e.myshopline.com` 进行真机双端实测。
2. **发版前必过总收口门**:
   - `verify/ag/REQ_CODEX_STAGE4B_SECURITY_R1.md`（总协议 00 §4A.1-3 安全并审）
   - `[QUEUED · FINAL BEDROCK COPY & SEO RE-BASELINE]: Unify affiliated Dongguan hub & live-vs-horizon copy across SSR static HTML + 4 JSON-LD schemas and re-seal SEO SHA-256 baseline upon user approval.`

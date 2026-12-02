# TOOLS — ag/mto-A-L5v02 (MTO Series A L5@v02.1)

TOOLS_USED: T01, T02, T03, T04, T05, T06, T08, T09, T10, T12

## 调用明细（对齐协议 17 §5）
- **T01**（仓库闸门脚本）：运行 `STRICT_HEX=1 scripts/check_gates.sh`、`model_gate.py`、`paths_check.py`、`global_scan.py`、`links_check.py`、`tools_check.py`、`code_checklist.py`、`learning_log.py`、`delivery_manifest.py`、`delivery_final.py`。
- **T02**（Three.js `GLTFLoader` + `@react-three/fiber` / `@react-three/drei` `useGLTF` 双引擎实机加载）：实机双引擎验证全量 20 个 `.glb`（`SV_MOTHER_MTO_v01.glb` + 19 个新 `v02` / Proxy `.glb`）及 4 类网络/损坏/3000ms 超时静默回退。
- **T03**（官方 Khronos `glTF-Validator`）：全量 20/20 `.glb` 实测 `0 Errors / 0 Warnings / 0 Hints`。
- **T04**（Playwright 真实浏览器自动化）：实测首屏 `0 WebGL`、4 卫星切换 `<= 120ms` 同步、`CLS = 0.000`、`INP <= 200ms`、动态槽位热切换（`P5-08 / P5-04 / 空 / 代理 SKU / 美区反倾销路由`）、Z1 零阻断提交与 3 次连点幂等、`/mto/status` 动态 `hold_hours`、5 类 `SFX-3` 故障静默回退与 `Scene 01` 底部嵌入卡。
- **T05**（桌面 `1440×900` + 移动 `375×812` Chromium 模拟矩阵）：验证 `scrollWidth === 375px` 零横滚与 `>= 44×44px` 3D 热点命中区（注：iOS Safari / Android Chrome 真机需用户于手机实测）。
- **T06**（Cloudflare R2 + `assets.spacevanta.com`）：规范键 `sv-model/{assets,product}/mto/*` 与兼容根键 `{assets,product}/mto/*` 双键打包（经批准 `requests/CFOPS/mto-r2-prefix-cache-v02.approval.md`，待用户执行 R2 上传与缓存规则）。
- **T08**（自包含 `.glb` 程序化建模与 LOD 瘦身 + 4000–4200K 离线冷态 WebP 烘焙）：产出 19 个水密闭合 `bbox.min.y === 0.0000m` `.glb`（LOD0/1/2）与 7 张无白边 RGBA WebP。
- **T09**（原生动效库白名单）：仅使用原生 CSS `transform/opacity`、rAF 与 Three.js（`sv-glb-stage.bundle.js` 离线打包），零运行时外链 CDN。
- **T10**（Shopline 主题设置 `{{#schema}}` 与 8 份 `web/i18n/*.schema.json`）：新增 `mto_slot_1_sku..mto_slot_4_sku` 动态后台槽位配置。
- **T12**（三端交付与打包工具）：PR、Google Drive 复核包及增量包同步（待 L4 签发 `L4_RESULT: PASS` 后落 `FINAL.md`）。

## 引用资源编号（RES）
- `RES-01`（PALETTE v1.2.1 / `dna.tokens.css`）、`RES-02`（`BRAND_TERMS.json`）、`RES-03`（`web-paths.json`）、`RES-04`（`MODEL_MANIFEST.json`）、`RES-05`（`links/LINKS.md`）、`RES-06`（`design/model-ecosystem/mto/A/L5/v02/`）、`RES-08`（`web/public/sv-driver/fx/REGISTRY.json`）、`RES-10`（`workers/REGISTRY.md`、`contracts/ENDPOINTS.md`）。

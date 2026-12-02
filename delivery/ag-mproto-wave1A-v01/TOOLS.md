# 工具登记记录（协议 17 §5 规则 tool-1 · 空间 1 Wave 1A L5@v01）

TOOLS_USED: T01, T02, T03, T04, T05, T06, T08, T09, T10, T12

## 工具使用明细
- `T01`：仓库全量门禁脚本（`scripts/check_gates.sh`、`model_gate.py`、`links_check.py`、`paths_check.py`、`global_scan.py`、`tools_check.py`、`code_checklist.py`、`delivery_manifest.py`、`delivery_final.py`）
- `T02`：Three.js `GLTFLoader`（40/40 GLB 实机加载）与 React 18 `@react-three/fiber` + `@react-three/drei` `useGLTF`（12/12 Wave 1A GLB 实机加载）
- `T03`：官方 Khronos `glTF-Validator`（40/40 GLB `0 Errors / 0 Warnings / 0 Hints`）
- `T04`：Headless Chromium Playwright 实机验证（144 帧 360° 闭盖 `0°` 零穿模、4 类故障注入静默降级、白底正方形图盲插、`404` 铭牌兜底、`/en-ca/` 精确 16 SKU 断言与双视口 CLS/INP）
- `T05`：Desktop `1440×900` & Mobile `375×812` 双端视口覆盖（真机 iOS/Android 留待上线前人工抽检）
- `T06`：Cloudflare R2 `sv-models` 规范键与 `assets.spacevanta.com`（零 `r2.dev`；对应 `CFOPS` 缓存刷新申请已提报）
- `T08`：水密二流形 GLB 构建与优化、4000–4200K `Cold P2` 320×320 RGBA WebP 离线渲染及 `esbuild` 单文件打包 `sv-glb-stage.bundle.js`
- `T09`：全仓纯净度与零裸色值/零 `innerHTML`/零蜂蜜残留词扫描
- `T10`：对齐主题配置 `sv_ca_phase1_nonfood_only` 与 `sv_models_base`
- `T12`：三端同步交付（GitHub PR、Google Drive `sv-models/` 对齐事项与完整交付、对话增量包与 R2 上传包）

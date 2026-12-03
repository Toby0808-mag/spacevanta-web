# TOOLS · ag/mproto-wave1C-v01（17 号协议工具选用声明）

TOOLS_USED: T01, T02, T03, T04, T05, T06, T08, T09, T10, T12

## 工具明细
- **T01**（`scripts/model_gate.py`）：模型技术闸 A — 全池 42 个 mproto `.glb` 校验 + 6 款新增 `hero_3d` 体积 `<= 32,768 B` / `r1` / 哈希核对 + Wave 1A 既有 `.glb` 零漂移校验。
- **T02**（Khronos `glTF-Validator` 2.0）：模型技术闸 B — 全池 `42/42` `0 Errors / 0 Warnings / 0 Hints` + 6 款新模型水密二流形与毫米包络校验。
- **T03**（Three.js `GLTFLoader` + React 18 `@react-three/fiber` / `@react-three/drei` `useGLTF`）：模型技术闸 C — 双引擎实机加载 + `Child_Tray_B` `0°` 闭盖 `144` 帧 `360°` 零穿模 + `MAT_AUTO_LABEL` 盲插与 404 压印实测。
- **T04**（Pillow / NumPy 4000–4200K `Cold P2` 像素审计）：6 张 `320×320` RGBA WebP 透明底净度（`borderAlphaMax=0`, `edgeNearWhitePct=0.0%`, `pureBlackPct=0.0%`）与 `ΔE2000 <= 2.0` 校验。
- **T05**（Playwright Chromium 双端实机审计）：4 站市场与 `/en-ca/` 精确 16 SKU 门控、4 类故障注入（404/503/损坏二进制/>3000ms）、Desktop `1440×900` & Mobile `375×812` CWV 与 `Z1` 零动效隔离实测（真实 iOS/Android 设备抽检按 `17 §5 T05` 留待合入前完成）。
- **T06**（`STRICT_HEX=1 bash scripts/check_gates.sh`）：仓内全闸门与净度审计。
- **T08**（`scripts/code_checklist.py`）：代码清单 pull/submit 留痕。
- **T09**（`scripts/learning_log.py`）：跨会话经验 review/add 留痕。
- **T10**（`scripts/delivery_manifest.py` & `scripts/delivery_final.py`）：三端交付清单与 Shopline 聊天增量包打包。
- **T12**（`gdrive` & `gh` CLI）：GitHub 堆叠 PR、Google Drive 同步、R2 双前缀上传包与 `R2_PURGE_URLS.txt` 生成。

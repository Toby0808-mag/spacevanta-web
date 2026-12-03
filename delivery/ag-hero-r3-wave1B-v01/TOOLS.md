# TOOLS · ag/hero-r3-wave1B-v01（17 号协议工具选用声明）

TOOLS_USED: T01, T02, T03, T04, T05, T06, T08, T09, T10, T12

## 工具明细
- **T01**（`scripts/model_gate.py`）：模型技术闸 A — 双模型 6 份 `.glb`（LOD0 `r3` / LOD1 `r2` / LOD2 `r1`）二进制头、自包含纹理、SHA-256、字节数与 L5 预算校验。
- **T02**（Khronos `glTF-Validator` 2.0）：模型技术闸 B — 6/6 `.glb` 官方校验 `0 Errors / 0 Warnings / 0 Hints` + 水密二流形与 12 颗 `mesh_choco_01..12` 底部中心枢轴验证。
- **T03**（Three.js `GLTFLoader` + React 18 `@react-three/fiber` / `@react-three/drei` `useGLTF`）：模型技术闸 C — 双引擎实机加载、`clip_lid_peek` / `clip_box_slide` 机械动作与 12 颗单颗升坛 360° 零穿模验证。
- **T04**（Pillow / NumPy 4000K S0 冷图海报审计）：2 份 640×640 RGBA WebP 透明底边净度、纯黑像素率（0.0%）与 ΔE2000 色差校验。
- **T05**（Playwright Chromium 双端实机审计）：1440×900 桌面端与 375×812 移动端 CWV（CLS / LCP / 横滚）、四站市场（US/GB/HK/CA）及 5–9 月热敏门控、Z3 三拍独白与 Z1 零动效隔离、5 类 SFX-3 故障注入（F1–F5）与第 3 槽位 `ViewportFocusRelay` 实测（注：WebGL 帧率为无头 Chromium ANGLE SwiftShader 软渲染，真实 iOS/Android 设备实机帧率仍按 `17 §5 T05` 留待合入前真机跑测）。
- **T06**（`STRICT_HEX=1 bash scripts/check_gates.sh`）：仓内全闸门 + 硬编码十六进制色值 + 路径所有权 + 净度检查。
- **T08**（`scripts/code_checklist.py`）：代码清单 pull/submit 留痕。
- **T09**（`scripts/learning_log.py`）：跨会话经验 review/add 留痕。
- **T10**（`scripts/delivery_manifest.py` & `scripts/delivery_final.py`）：三端交付清单与 Shopline 聊天增量包打包。
- **T12**（`gdrive` & `gh` CLI）：GitHub PR + Google Drive 交付目录同步 + Cloudflare R2 上传包与 `R2_PURGE_URLS.txt` 生成。

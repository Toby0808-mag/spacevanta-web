# TOOLS · ag/hero-r3-wave1B-tumbler-v1（17 号协议工具选用声明）

TOOLS_USED: T01, T02, T03, T05, T06, T08, T09, T10, T12

## 工具明细
- **T01**（`scripts/model_gate.py`）：V1 Tumbler `lod0/lod1/lod2` 体积（`<= 480 KB << 4 MB`）、哈希与清单校验 + `prod_scene_choco_v01` 零漂移校验。
- **T02**（Khronos `glTF-Validator` 2.0）：全组 `6/6` `.glb`（3 份 V1 Tumbler + 3 份零漂移 Choco）`0 Errors / 0 Warnings / 0 Hints` + 水密二流形与内壁 4 道刻度环零穿外壁审计。
- **T03**（Three.js `GLTFLoader` + React 18 `@react-three/fiber` / `@react-three/drei` `useGLTF`）：双引擎加载 + `clip_lid_peek` + `State A / State B / State A+B` 局部剖切面三态与 4 档（150/250/350/450 ml）液面实机渲染校验。
- **T05**（Playwright Chromium 实机审计）：五类 `SFX-3` 故障注入（F1–F5 -> 退纯 A `r1` 基线）、减动效 `0ms` 直切、内胆饮品区蓝光 `0.0%`、双端 CWV 与 `Z1` 物理隔离。
- **T06**（`STRICT_HEX=1 bash scripts/check_gates.sh`）：仓内全闸门与净度校验。
- **T08 / T09 / T10 / T12**：代码清单、学习日志、三端交付打包与 GitHub / Google Drive 同步。

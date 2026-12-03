# TOOLS — ag/scene-hero-tumbler-choco-p1p2 (PR #95 Tumbler & Choco P1 + P2 Promotion)

TOOLS_USED: T01, T02, T03, T04, T06, T08, T09, T12

## 调用明细（对齐协议 17 §5）
- **T01**（仓库闸门脚本）：运行原版 `scripts/model_gate.py`（`EXIT=0`）、`STRICT_HEX=1 scripts/check_gates.sh`、`paths_check.py`、`global_scan.py`、`links_check.py`、`tools_check.py`、`code_checklist.py`、`learning_log.py`、`delivery_manifest.py`、`delivery_final.py`。
- **T02**（Three.js `GLTFLoader` + `@react-three/fiber` / `@react-three/drei` `useGLTF` 双引擎实机加载）：实机验证 8/8 Draco `.glb`（Tumbler `lod0` `905.4 / 1042.6 ms`、Choco `lod0` `575.8 / 666.1 ms`，远低于 `2500 ms` 闸门）及 4 类 V-P5 故障静默回退。
- **T03**（官方 Khronos `glTF-Validator`）：全量 8/8 `.glb` 实测 `0 Errors / 0 Warnings / 0 Hints`，`0` 未用材质。
- **T04**（Playwright 真实浏览器自动化）：实测标准舞台 + 悬浮态 4100K 补光（`pureBlackPct = 0.00%`、`foodZoneBlueBleedPct = 0.0%`、`W/C = 11.65 / 11.28 >= 1.60`）、6 轨临界阻尼（`0.000°` 超调 / `<= 420ms` / `?sv_motion=off` `0ms`）、`lift_off_tiandigai` 41.0 mm 净空、`webglContextCreatedCount = 1`、`dispose5Rounds = 0/0`、`pageErrors = 0`。
- **T06**（Cloudflare R2 三路键名同步包与清除清单）：完整产出规范键（`sv-model/product/...`）、根目录兼容键（`product/...`）与 Bundle 槽位键（`sv-model/product/{p4-01,p5-02r}/SV_MPROTO_*_lod2.glb`）三路 R2 同步包、`R2_PURGE_URLS_p1p2.txt` 与 `r2_sync_p1p2.sh`。
- **T08**（2K PBR 纹理生成 + 高细分流形建模 + Draco 编码）：8 份自包含 `.glb`（Tumbler `DeltaE = 1.190`、Choco `DeltaE = 0.471`、Choco `lod2` 紧凑闭合礼盒 `219.0×40.5×170.5 mm` / `4,142 tris`）；散装 2K 源 PNG 仅归档 Google Drive，不入 GitHub。
- **T09**（原生动效与离线打包白名单）：使用 Three.js + `esbuild` 重编离线 `sv-glb-stage.bundle.js`，零外链 CDN，零新增裸 hex（`STRICT_HEX=1` 0 命中）。
- **T12**（三端交付与打包工具）：PR、Google Drive 正式交付目录同步及对话增量包/R2 三路同步包生成与 SHA-256 锁定。

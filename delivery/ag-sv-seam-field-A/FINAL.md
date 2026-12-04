# 最终交付声明：第一单全局页面级软特效 `sv-seam-field`（`SFX-4` · A 代 `VA-03` · `L5@v01`）

ITEM: softfx/sv-seam-field
TREE_PATH: sv-softfx/sv-seam-field/A/X/L5@v01/正式交付/
SCOPE: web/public/sv-driver/fx/page/
SCOPE: web/components/sv-driver/sv-fx-mount.html
L4_REF: design/softfx/sv-seam-field/L4/L4_实际应用九维复核.md
DRIVE_SYNCED: yes
GEMINI_DRIVE_UPLOAD: TIMEOUT_FILES
INCREMENT_ZIP: chat_increment_sv_seam_field_A_L5v01.zip
INCREMENT_SHA256: 292831169f2b17dcaae265e75d3f687cb3d0f74913ededb3ffc724cedeb7e5ad

## 封板说明
- **设计基线**：`sv-softfx/sv-seam-field/A/X/L5@v01`（`SFX-4` · 选定变体 `VA-03` 同源微内核双子引擎；历史 `X/X/L5@v01` 原样封存不动；前置设计 PR #117 已落盘 `L4_RESULT: PASS`）。
- **旧版全局软特效废除**：按用户明确确认物理删除旧版 `web/public/sv-driver/sv-seam-field.{js,css}` 与 `web/components/sv-driver/sv-seam-field-mount.html`，并将 `web/components/sv-dna-head.html` 切换至共享 `components/sv-driver/sv-fx-mount.html`（含 Sline `request.page_type != "checkout"` 物理零注入与 `C2` 六开关）。
- **核心产出与实机门禁（详见 `verify/ag/VERIFY_sv-seam-field_A_L5.md`）**：
  - 同源微内核 `sv-seam-field.js` + 零裸 hex 令牌样式 `sv-seam-field.css` + 按端动态单加载 `adapters/desktop-ambient.js`（Desktop 总包 `11.62 KB gz <= 30 KB`）与 `adapters/mobile-recess.js`（Mobile 总包 `10.15 KB gz <= 30 KB`）。
  - Playwright `4× CPU` 节流实测：`P-A` `61.5 fps`（`>= 55 fps`）、`CLS = 0`、`maxLongTaskMs = 0 ms`、`TIDAL_GLIDE / BEVEL_DWELL / YIELD_HOTSPOT` 全通、WebGL 故障零报错回退 `r2`、`P-C` 硬锁 `r1`、`Z1` 与数字 `transitionDuration = 0s`、`[data-sv-food-window]` 蓝光 `0.0%`、Mobile `375px` 零横向溢出与零点击拦截、Checkout 双重物理零注入。
  - `web/public/sv-driver/fx/REGISTRY.json` 完整保留既有 5 条 `SFX-3` 条目零破坏。
- **配额实结（`15 v5.0` F 池）**：`CLASS: PRECISION`（Standard 封顶 `<= 2.0%` / `<= 20` 步内，实际估算约 `0.45%` / `~1,890,000` token，远低于 F 池 `12%` 上限）。

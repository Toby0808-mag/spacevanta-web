# 最终交付声明：第二单全局组件软特效 `sv-comp-fx`（`SFX-2` · A 代重做版 `VC-03R` · `L5@v01`）

ITEM: softfx/sv-comp-fx
TREE_PATH: sv-softfx/sv-comp-fx/A/X/L5@v01/正式交付/
SCOPE: web/public/sv-driver/fx/component/
SCOPE: web/components/sv-driver/sv-fx-mount.html
L4_REF: design/softfx/sv-comp-fx/L4/L4_实际应用九维复核.md
DRIVE_SYNCED: yes
GEMINI_DRIVE_UPLOAD: TIMEOUT_FILES
INCREMENT_ZIP: chat_increment_sv_comp_fx_A_L5v01.zip
INCREMENT_SHA256: 0000000000000000000000000000000000000000000000000000000000000000

## 封板说明
- **设计基线**：`sv-softfx/sv-comp-fx/A/X/L5@v01`（`SFX-2` 重做定型版 `VC-03R`，含白名单 `SFX-2-FSP` 与 `sv-vision-space`；前置设计 PR #117/#118 已落盘 `L4_RESULT: PASS`）。
- **核心产出与实机门禁（详见 `verify/ag/VERIFY_sv-comp-fx_A_L5.md`）**：
  - 唯一组件主核 `sv-comp-fx.js` + 零裸 hex 样式 `sv-comp-fx.css` + 按需懒加载折纸视觉子模块 `vision-origami-scene.js`（三件总包 `13.88 KB gz <= 30 KB`）。
  - **`sv-fsp-seam`（`Z4 · I2`）**：等轴测包裹 `SV -> Sea/Pickup -> Air/Door` 单次不循环解锁（`<= 540ms / <= 580ms`），舞台高 `78px`、距 `Z1` 净空 `16px`，数字 `transitionDuration === 0s`（规则 `2-d`），`shipping-intelligence` 超时或异常静默隐藏且结账无阻。
  - **`sv-vision-space`（`Z3 · I2/I3`）**：首页 `sv-privilege-faq.html` 静态 HTML 移除 `02–05 Planned` 远期标签并收敛为诚实实景 `#sv-vision`（无 JS SEO 100% 可抓取），内嵌四幕无字折纸闭环 + 同页 `<dialog>` 升维空间（`P-A` `r3` `62.4 fps`，WebGL 故障回退 `r2`，`Esc` 退出 `32.57 ms < 100ms`）。
  - 全量预埋 `data-sv-p2-origin / obj / node` 挂点（`origin=2`, `parcel/plane/house/canopy`, `7` 节点）与防死板三曲线底座，零破坏既有 5 条 `SFX-3` 与第一单 `SFX-4`。
- **配额实结（`15 v5.0` F 池）**：`CLASS: INTERACT`（Standard 封顶 `<= 1.5%` / `<= 15` 步内，实际估算约 `0.42%` / `~1,764,000` token，双单合计 `~0.87%` 远低于 F 池 `12%` 上限）。

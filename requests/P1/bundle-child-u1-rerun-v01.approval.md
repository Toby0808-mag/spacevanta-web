# bundle-child-u1-rerun-v01.approval.md

> 转录说明：本文件由 Antigravity 按用户新对接规则（"批准以文字形式输入，由施工方代为上传 Drive 与库"）转录自用户 2026-11-30 对话批准原文。
> 第 4 条后半段在施工方上下文中被截断，以【转录补全】标注的内容依据同一批准的已确认要点补全，待用户核对；如需逐字版本请用户补贴原文后以新提交覆盖（approval 由 gov 分支维护）。

- **REQUEST_ID**: bundle-child-u1-rerun-v01
- **REQUEST_SHA256**: 038366641a7d442a2e1ff15afb51d976f3c98a572f9f6d78c91efae3219cdbef
- **BASE_ASSET**: sv-model/bundle/Child_Tray_v01 + SV_CHILD_COLD_P2_v01（对齐序列A · L5@v02 & L3 r2 正式基线）
- **APPROVED_TYPE**: P1（热点精细度）+ V1（基础变体 · 配色进一步升级）+ 细节雕刻升级
- **CAP**: 150000（计入所属资产迭代额度，实控不得超 CAP）
- **SANDBOX_SCOPE**: u-runs/ag/VP/（严禁在试验期原地覆盖主干与 L5/v02/ 资产）
- **DRIVE_UPLOAD_MODE**: MANUAL_UPLOAD_AFTER_30S_TIMEOUT（30 秒内无法建立 Drive 链接，暂停上传 Drive，由用户手动上传本对话转文档）

APPROVED_BY: user
APPROVED_AT: 2026-11-30
STATUS: APPROVED

## 施工强制约束（批准随附条款）
1. **V1 · 配色进一步升级（守 PALETTE v1.2.1 & E0 红线）**：
   - 在授权档位（`bundle_mto`：金属面 `alpha` 12%–20%、接缝光 `beta` 0.3–0.5、`delta = 0`）内优化五阶拉丝金属（`recess → gunmetal → slate → steel → pewter`）明度与粗糙度分阶，提升盒盖立体层次与暖纸双阶内腔反衬；Cold P2 2D 图去生硬白边并严格同源配色。
   - 严守 E0 锁定令牌（`paper` `#FBF7F0`、`paper-subtle` `#F3EFE8`、`ink` `#252321`、`seam-aura` `#E5FFFF`），暖冷比 `W/C >= 1.60`、光晕冷相占比合规、组件零裸 hex、深金属父级必叠 `seam-aura`（对比度 11.72:1 AAA）、严守 `metalRampGuard`（`#DBD9DA` 仅落渐变末 18% 且与 `#E5FFFF` 物理隔离）。
2. **P1 · 热点精细度（不新增热点体系）**：
   - 保持既有 2 组核心热点（`HS_BAY_GRID` 含 `bay_1..bay_6` 子焦点 + `HS_SV_CREST`）与 4 条 C1 触发动效，不得新增热点体系；打磨 6 格实机触碰命中反馈与引导提示，保留键盘替代入口、触控 `>= 44px` 及闭盖（`0°/12°`）自动开盖至 `72°` 防穿模联动。
3. **细节雕刻升级（几何与预算闸门）**：
   - 明确记录雕刻与 45° 外倒角/腰线槽/SV 折纸接缝精雕改动节点，严控面数与单 `.glb` 体积（`<= 300MB`），`Bundle_MOTHER` 保持 `0` 三角/材质/阴影及 `anchor_A/B/C` 冻结面不变；`Child_Tray` 共享材质槽保持 `<= 12` 槽不退化。
4. **验证与红线**：
   - 完成后须在 `u-runs/ag/VP/` 产出同机位 `100%` / `200%` 对比图（含高 DPI 验证）、实测面数/体积/色差报告，跑通三层技术闸（`model_gate.py` + `glTF-Validator` 0 Errors + `GLTFLoader` & `useGLTF` 双引擎实测）；
   - 【转录补全】默认市场 HK + 英文内容对齐、`checkout*` 零触碰、守 KV 五禁、禁 `r2.dev`；不修改原 `.request.md`。
   - 【转录补全】完成后提交复核；经用户批准采用后，方可按协议 11「先清后交」执行三端交付（成果不改变原 L5，采用后以新 L5 版本落位）。

## 采用批复（ADOPTION · 2026-12-01 · 用户文字批准转录）
- **ADOPTION**: APPROVED_BY_USER — 批准采用 `bundle-child-u1-rerun-v01`（VP01），走 **选项 B**：转正时补外倒角四角微角块闭合（`sculpt_chamfer45_tray` / `sculpt_chamfer45_lid` 精确 45° 共顶点梯形斜接或同材质 `mat_metal_pewter` 微型斜接角块，零缺口/零穿插/零 Z-fighting，材质槽 12 <= 12，LOD0 <= 1,920 tris）。
- **NEW_L5**: `design/model-ecosystem/bundle/L5/v03/`（不可变；Drive `sv-model/bundle/L5/v03/`，`GEMINI_DRIVE_UPLOAD: ACTIVE`）；`SMART_MODEL_REGISTRY_bundle_v03.md`。
- **L4_REF**: `design/model-ecosystem/bundle/L4/L4_REVIEW_bundle_VP01_P1_V1_sculpt.md`（L4_RESULT: PASS）。
- **DELIVERY**: 协议 11 v2.0「先清后交」：清 `_trial/`/沙箱临时脚本/旧候选残留（保留 L5@v01..v03）→ FINAL.md（`TREE_PATH: sv-models/生态业务模型/bundle/A/U2/V1/L5@v03/正式交付/`）+ MANIFEST.md 过 `scripts/delivery_final.py check` → GitHub 完整版 PR + Drive drivepack（`DRIVE_SYNCED: yes`）+ 对话 `--kind chat` 增量包。

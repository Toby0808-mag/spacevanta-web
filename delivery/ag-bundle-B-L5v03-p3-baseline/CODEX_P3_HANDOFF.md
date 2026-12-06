# Codex P3 精密化加固对接单 · Bundle Series B（`L3r2-B · L5@v03`）

- **遵循协议**：`docs/protocols/23_精密化加固P3协议_v1.0.md`、`docs/protocols/24_工具调用规则_v1.0.md`、`docs/protocols/09_施工记录协议_v2.0.md`
- **交接方**：Antigravity（前端施工总方，`ag/bundle-B-L5v03-p3-baseline`）
- **接手方**：Codex（精密化加固分支 `cx-p3/bundle-B-L5v03`）
- **实测基线分**：`95 / 100`（≥ 80 分门槛，实测依据见 `verify/ag/VERIFY_bundle_B_L5v03.md`）

---

## 一、Codex P3 基准输入路径（只读原文件，严禁在 `cx-p3/*` 修改）
1. **本地可运行基线运行时工程（页面 + 驱动 + 样式 + 数据）**：
   - 启动脚本：`web/public/sv-bundle/serve-baseline.mjs`（`node web/public/sv-bundle/serve-baseline.mjs --port 4173`）
   - 基线页面：`web/public/sv-bundle/bundle-l5v03-baseline.html`
   - 驱动与壳层：`web/public/sv-bundle/{sv-bundle-unified-driver.mjs, sv-bundle-unified-driver.bundle.js, sv-bundle-p2-app.js, sv-bundle-p2-app.css, sv-bundle-float-shell.js, sv-bundle-float-shell.css, sv-bundle-tokens-bridge.css}`
   - Sline 区块只读参考：`web/public/sv-bundle/sline-ref/{home-core-showcase.html, sv-bundle-workspace.html}`
   - Cold 2D 映射与底图：`web/public/sv-bundle-cold2d/*`、`web/public/bundle-child-cold/*`
   - 目录种子与 SFX-3 配置：`web/public/sv-driver/catalog-adapter/*`、`web/public/sv-driver/fx/model/{sv-fx-model.js, profiles/bundle-tray-b.json}`
2. **3D 模型资产与清单（40 份 `.glb`，Khronos 0 错误）**：
   - `assets/3d/ecosystem/ag/Bundle_MOTHER/`
   - `assets/3d/ecosystem/ag/Child_Tray_B/`（`lod0/1/2` + `mproto-base/` 共 9 份 `.glb`）
   - `assets/3d/products/bundle_B_mproto/`（30 份 Hero `.glb` + 7 份 Cold P2 WebP）
3. **L5 参照截图与基线评分依据**：
   - 19 张参照与基线截图：`verify/ag/screenshots/bundle-B-L5v03/`（含 `SHA256SUMS.txt`）
   - 五维实测基线分：`verify/ag/VERIFY_bundle_B_L5v03.md`

---

## 二、Codex P3 输出协议路径（`cx-p3/bundle-B-L5v03` 分支专属白名单）
按 `docs/protocols/23_精密化加固P3协议_v1.0.md` §4–5 与 `scripts/check_gates.sh` v4.3，Codex 仅写入以下受控路径：
```text
p3/bundle-B-L5v03/
  P3_PATCH.diff                          # 相对 main 基线提交的统一补丁（不改原文件）
  P3_REPORT.md                           # 五类加固说明与风险评估
  P3_SCORE_R1.md                         # Protocol 23 §3 五维评分表（目标 95–120）
requests/P3/bundle-B-L5v03.request.md    # 经 scripts/p3_check.py 校验
verify/cx/                               # Codex 复测实录
learning/codex/LEARNING_LOG.md           # Codex review & add 记录
delivery/cx-p3-bundle-B-L5v03/           # MANIFEST.md + TOOL_LOG.md + 交付元数据/UPLOAD_SOURCE.md
```

### `requests/P3/bundle-B-L5v03.request.md` 字段参考
```text
TARGET: web/public/sv-bundle/, web/public/sv-bundle-cold2d/, assets/3d/ecosystem/ag/Child_Tray_B/, assets/3d/products/bundle_B_mproto/
BASELINE_SCORE: 95
TARGET_SCORE: 110
EST_MSGS_CODEX: 25
DRIVE_SYNCED: yes
SHA256: <P3_PATCH.diff 64位 SHA-256>
STATEMENT: 本提交不改 L5，不改原文件，仅输出补丁到 p3/ 目录。
```

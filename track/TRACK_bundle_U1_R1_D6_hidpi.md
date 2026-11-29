# TRACK_bundle_U1_R1_D6_hidpi.md

STATUS: HANDOVER
OWNER_PRIMARY: Antigravity
OWNER_HANDOVER: Cursor
SHEET_ID: U1-bundle-R1
ROUND: R1
TARGET_BRANCH_CU: cu-u/bundle-U1
POOL: FOLLOWUP
TOKEN_CAP_HANDOVER: 20000
SCOPE: u-runs/cu/bundle/R1/D6_hidpi_gpu/

## 交接原因（硬件边界如实声明，非算力不足）
- Antigravity 在云端 Linux 沙箱已完成 `U1-bundle-R1` 全部 8 条方向（`D1–D8`）的模型构建、薄壳剥离、11 款 SKU 自适应挂载、Cloudflare 三后端压测、智能模型 G-0 契约、`D6` 合体模型（`1,560 tris / 120.7 KB`）、`D8` 材质合并（`37 → 12` 槽、`108.1 KB`）、`D7` Cold P2 色差校准（$\Delta E \le 2$），以及 **DPR 2x（1600×1200）与 DPR 3x（2400×1800）MSAA 8 帧微摆防闪烁量化验真**。
- 鉴于云端 Linux VM 无物理 GPU（`/dev/dri` 缺失，WebGL2 运行于 SwiftShader 软渲染），无法产出**真实物理 GPU + 高 DPI 屏**的硬件渲染帧。
- 按方向单 D6 硬性要求（「必须提交真实高 DPI 屏（非仅 SwiftShader）70° SV 特写无亮棱锯齿闪烁验证」）与《总协议 v3.0》§2 /《Cursor 辅助接管协议 v3.0》，特在 `POOL_FOLLOWUP`（`150k` 池内划拨 `20k` 上限）开启窄范围硬件验真接管。

## Cursor 接管操作指引（仅限 `SCOPE:` 内）
1. 在具备物理 GPU + Retina/HiDPI 屏的本地设备检出 `cu-u/bundle-U1`（基于 `ag-u/bundle-U1`）。
2. 启动本地静态服务打开 `u-runs/ag/bundle/R1/D6/hidpi_real_device_verify.html`（已预加载 `D8_Child_Tray_merged.glb` 与 `D6_Child_Tray_hybrid.glb`）。
3. 点击 `70° SV Crest Close-up` → `Run 8-Frame Anti-Flicker Micro-Orbit` → `Download HiDPI PNG Evidence`，核对输出 JSON 中 `isHardwareGpu: true` 与 `verdict: PASS_ZERO_FLICKER`。
4. 仅将真机截图、`UNMASKED_RENDERER_WEBGL` 日志与 `U1_run_D6_hidpi_cu.md`（写 `POOL: FOLLOWUP`、`TOKENS_USED <= 20000`）落盘至 `u-runs/cu/bundle/R1/D6_hidpi_gpu/` 并提交复核；完成后由 Antigravity 将本文件改为 `STATUS: RETURNED`。

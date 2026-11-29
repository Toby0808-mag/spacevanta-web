# TRACK_mto_U1_R1_D6_hidpi.md（窄范围物理 GPU HiDPI 200% 验真交接单）

STATUS: HANDOVER
SCOPE: u-runs/ag/mto/R1/D6/hidpi_real_gpu_evidence/
ITEM: model-ecosystem/mto
ROUND: R1
SHEET_ID: U1-mto-R1
DIRECTION: D6
ISSUED_BY: Antigravity (ag-u/mto-U1)
ISSUED_AT: 2026-11-29

## 交接原因（仅限物理 GPU 硬件采集）
当前云端沙箱 VM 仅配备软件渲染器（SwiftShader WebGL2），已完成全部 25 份 `.glb` 的三层闸 A/B/C（`GLTFLoader` + `useGLTF`、`pureBlackPct = 0.00%`）及一键本地物理 GPU 验真页 `u-runs/ag/mto/R1/D6/hidpi_real_gpu_verify_mto.html`。为满足 `U1-mto-R1` D6 真实物理 GPU 高 DPI 屏（`DPR ≥ 2`）200% 防闪烁验真，按《05_Cursor辅助接管协议_v3.0》开出窄范围 `HANDOVER`。

## Cursor 接管操作步骤（仅允许写入 `SCOPE:` 目录）
1. 在配备真实物理 GPU + HiDPI 显示屏的本地环境，于 `u-runs/ag/mto/R1/D6/` 目录运行 `python3 -m http.server 8787`。
2. 浏览器打开 `http://127.0.0.1:8787/hidpi_real_gpu_verify_mto.html`，分别在 `Zoom 100%` 与 `Zoom 200%` 下核验 `BLOCK (668 tris)`、`PRISM (876 tris)`、`FOLIO (232 tris)` 边缘无亮棱闪烁与帧率 `60fps`。
3. 将实机截图与 HUD GPU 型号记录保存至 `u-runs/ag/mto/R1/D6/hidpi_real_gpu_evidence/` 并提审；完成后由 Antigravity 将本单翻为 `STATUS: RETURNED`。

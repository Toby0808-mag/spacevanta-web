# RUN_P2 · Bundle 序列 B（L3r2-B · L5@v02+）单驱动收口、四方向×四维度物理交互与 M-S 确定性总线

- **REQUEST_ID:** `bundle-B-multidim-interactive-float-p2`
- **BRANCH:** `ag-u/bundle-B-multidim-interactive-float-p2`（基于 V1 PR #106 -> P1 PR #102 叠栈）
- **SANDBOX:** `u-runs/ag/VP/P2/bundle-B-multidim-interactive-float-p2/_trial/`
- **APPROVAL:** `requests/P2/bundle-B-multidim-interactive-float-p2.approval.md`（`APPROVED_BY: user`，2026-12-03）
- **REQUEST_SHA256 (body / full):** `76ddab25…` / `054112fc2fc4695497a3a3de8a52010120a18936c1243488ea75e0f95f2a46f5`
- **CAP 封顶 / 口径:** `3,360,000 CAP`（三单总非叠加封顶 `8,960,000 CAP`，AB 共享池列支；严禁在 `L4_RESULT: PASS` 前清理 `_trial/` 或合入 `main`）
- **默认悬浮形态：** 承接 V1 胜出形态 `V1-Float-B`（侧翼一体化悬浮抽屉），同时保留 `layoutVariant: 'float_a'` 可切换参数。

---

## 1. 单驱动彻底收口、SFX-3 分离与第 6 格 `T3-A` 试吃袋资产

- **单一持久化 3D 驱动**：`_trial/driver/sv-bundle-unified-driver.mjs`（打包件 `sv-bundle-unified-driver.bundle.js`）合并原 `sv-glb-stage.js` 与 `BundleDriver/BundleScene3D.js`，提供统一单例 `window.SVBundleUnifiedDriver` 及兼容桥接 `window.BundleDriver.__unified = true` / `window.SVGlbStage.__unified = true`，全站严格 `Active WebGL <= 1`。
- **SFX-3 全量外置配置**：`_trial/profile/bundle-tray-b.json`（`schema_version: 2.0.0`）外置 `model_sha256` / `lod_sha256`（绑定 P1 新哈希）、`tasting_sachet_sha256`、4100K 光棚 Rig、统一相机预设、Z/Y/球面/封箱曲线参数、热点文案及 M-S 总线协议，零动画烘入 `.glb`。
- **第 6 格 `T3-A` 试吃小枕袋资产**：`_trial/model/tasting-sachet/SV_MPROTO_BASE_tasting_sachet.glb`
  - 确定性构建（二次重跑 SHA-256 逐字节一致）：`13,176 B` / `600 tris` / `2 materials`（`mat_sachet_foil` + `MAT_AUTO_LABEL`）/ `0 animations` / 实测外包络 `54.0 × 66.0 × 14.75 mm`（`minY = 0.0000`）。
  - `SHA-256`: `f08a311b61f39e3b4b9017bb2105bd8f5df6f828e2dafbd83ed4f2f7252c3dbf`（登记于 `_trial/model/tasting-sachet/MODEL_MANIFEST.json`）。
  - **原版三层技术闸全绿**：
    - Gate A（原版 `scripts/model_gate.py` 临时镜像）：`OK: model-gate passed` · `EXIT=0`（`_trial/gates/gate_a_tasting_sachet.txt`）
    - Gate B（官方 Khronos `gltf-validator`）：`0 Errors / 0 Warnings / 0 Infos / 0 Hints`（`_trial/gates/gate_b_tasting_sachet.json`）
    - Gate C（`GLTFLoader 18.9 ms` + R3F `useGLTF 222.4 ms`）：`PASS`（`_trial/gates/gate_c_tasting_sachet.json`）

---

## 2. 四方向物理体验 × 四维业务联动实测（`_trial/gates/p2_e2e_report.json`）

| 维度 | 核心规范与实测验证 | 结果 |
|---|---|---|
| **Z 轴空间升维与 S5 回收** | `S0 (0 WebGL / 0 GLB / CLS=0)` → `S1 (<=80ms scale 1.02 + 2px 蓝缝)` → `S2 (240ms)` → `S3 (Active WebGL=1)` → `Esc` `S4 (120ms)` 归位归焦；**连续 5 轮 `S0->S3->S5` 显式三段 `dispose()`**：活体几何体 `[54, 54, 54, 54, 54]`（漂移 **`0 <= ±2`**）、每轮回收后残留几何体 **`0`**、Active WebGL **`0`** | **PASS** |
| **Y 轴桌面双向装卸** | 拖入悬停磁吸环 + 原品 `10°` 微倾让位；松手 `280ms` 落槽 + `1.4mm` 微回弹（`minY = 0.0000 m` 零穿底）+ `180ms` 槽底脉冲；槽内拔出实体抬升 `22mm` 并前倾 `11° / 12.8°`（锁定 `8°–14°`），跨槽互换与拖入 `Don't want it` `220ms` 退场全通过 | **PASS** |
| **Y 轴移动 `<768px`** | `375×812` `scrollWidth === 375`；单拇指点槽/点品实测 **INP `17.9 ms` / `142.5 ms`（<= 200 ms）**；纵向滑屏（`dx=5, dy=72`）0 误触发、横向轻划（`dx=64, dy=4`，`>=28px` 且 `>1.4×` 纵向）稳定触发同池快换 + `navigator.vibrate(8)` | **PASS** |
| **球面环视与热点防穿模** | `12px` 防抖死区实测 8px 抖动 `0` 偏移；`360°` 水平阻尼环视 + 俯仰围栏严格钳位 **`[-18°, +58°]`**；闭盖点 `HS_BAY_GRID` 自动先临界阻尼开盖 `72°` 再 `380ms` 推近 + `7.5mm` 微抬，**`CLS = 0` 原地联动 `What Arrives` 双态覆标抽屉与 G-0 质检号**；开盖点 `HS_SV_CREST` 自动先合盖 `0°` 再切 `70°` 折纸蓝缝特写；`Esc` 复位 `tray_view` | **PASS** |
| **时间轴演礼与幂等** | 跨页进页 `240ms` `12°->72°` 开盒迎宾聚焦 Bay 6；`Add This Bundle` **`0.1 ms` 异步加购 + 三连点锁死仅派发 `1` 次**（Z1 按钮与数字 `100%` 零动效），并行 **三段封箱演礼实测 `440.5 ms`（`<= 480 ms`、`maxOvershootDeg = 0.0`、`lidDeg = 0`）** | **PASS** |
| **四维业务联动** | ① 饮食冲突 3D 槽环警示 + 一键同池平替；② Bay 6 `T3-A`（`SV_MPROTO_BASE_tasting_sachet.glb`）↔ `T3-B`（满箱 10% `P1-04`）动态切换；③ 跨池 `2/2` 上限阻尼拒收微震 + 提示条；④ Pool 5 48h 激光刻字 3D 微标（`A. CHEN`）+ `MixedMtoHintF2` 同步显隐 | **PASS** |
| **M-S 确定性总线** | `sv:bundle:cmd` 全部 10 条指令（`focus_bay / focus_crest / set_lid / preview_swap / highlight_conflicts / set_bay6_mode / set_permission_scope / trigger_seal / promote_float / demote_cold`）经 `sv:bundle:state_snapshot` 逐一验绿，全部 26 帧快照 `llmCallsCount === 0`；登记草案见 `_trial/docs/ms_bus_registry_draft.md` | **PASS** |
| **光学与静态纯净度** | Desktop `W/C = 12.79`、Mobile `W/C = 9.88`（`>= 2.51`）；`pureBlackPct = 0.00%`；`innerHTML = 0`、`STRICT_HEX` 0 违规、写死价格 `0`、品牌词 `translate="no" class="notranslate"` | **PASS** |
| **`?sv_motion=off`** | CSS `transitionDuration = 0s`，封箱演礼 **`0 ms` 直切终态**（`lidDeg = 0`） | **PASS** |

---

## 3. 5 类 SFX-3 + 4 类网络异常静默降级实证（`_trial/gates/p2_fault_fallback_log.json`）

全部 9 类注入故障在硬超时 `<= 3,000 ms` 内 100% 静默回退至 `r1` / P1 2D 映射底座，`pageErrors = 0`、`Active WebGL = 0`：

| 分组 | 注入故障 | 触发原因 `degradeReason` | 回退 2D 可见 | `pageErrors` | 结果 |
|---|---|---|---|---:|---|
| SFX-3 #1 | 缺必需锚点（移除 `SVFX_seam_seal`） | `missing_anchor` | 是 | 0 | **PASS** |
| SFX-3 #2 | 模型哈希不匹配（`badSha=1`） | `sha256_mismatch` | 是 | 0 | **PASS** |
| SFX-3 #3 | Profile 损坏 JSON（`{corrupt-json`） | `corrupt_profile` | 是 | 0 | **PASS** |
| SFX-3 #4 | Profile 请求挂起超时 | `resource_timeout` | 是 | 0 | **PASS** |
| SFX-3 #5 | 运行时 WebGL 上下文丢失（`WEBGL_lose_context`） | `webgl_context_lost` | 是 | 0 | **PASS** |
| Network #1 | GLB HTTP 404 | `glb_network_error` | 是 | 0 | **PASS** |
| Network #2 | GLB HTTP 500 | `glb_network_error` | 是 | 0 | **PASS** |
| Network #3 | GLB 请求挂起超时（硬中断） | `resource_timeout` | 是 | 0 | **PASS** |
| Network #4 | GLB 二进制头损坏（`glTF-corrupt`） | `glb_corrupt` | 是 | 0 | **PASS** |

---

## 4. 双端录屏与分镜证据（`_trial/evidence/`）

- `p2_desktop_interaction.webm` — Desktop `1280×800`（`640×400` 录制）完整四方向交互、热点防穿模运镜与封箱演礼录屏
- `p2_mobile_interaction.webm` — Mobile `375×812` 单拇指点选 + 槽内横向轻划快换录屏
- `p2_storyboard_desktop.png` — Desktop S0 → S3 迎宾（含 T3-A 试吃袋）→ Bay 01 聚焦 + `What Arrives` → `SV Crest 70°` → 封箱终态 5 格分镜
- `p2_crest_vs_bay_focus.png` — `HS_BAY_GRID` 微距微抬 + CLS=0 双态覆标 vs `HS_SV_CREST` 70° 折纸蓝缝并排对比
- `p2_seal_ceremony_strip.png` — 封箱前（含 Pool 5 `A. CHEN` 48h 激光微标 + Bay 6 试吃袋）vs 封箱后静态对比
- `p2_storyboard_mobile.png` — Mobile `375×812` 38vh/62vh 抽屉 + 原地 `What Arrives` 分镜

---

## 5. 失败与调试诚实记录

1. **SwiftShader 封箱超时根因与硬件级封顶**：初跑 `playSealCeremony()` 在无 GPU SwiftShader 下因单帧耗时 ~350 ms 导致末帧跨越至 `799.5 ms`；加入壁钟硬截止定时器（`totalMs - 20ms`）与零过冲终点收敛后，实机软件光栅化亦稳定落于 `~440 ms`（`<= 480 ms`），硬件 GPU 下保持满帧平滑过渡。
2. **`RoomEnvironment` 几何体回收**：5 轮 S5 回收初跑 `drift = 0` 但残留 `1` 个几何体，溯源为 `PMREMGenerator.fromScene(new RoomEnvironment())` 临时场景未调用 `.dispose()`；补充 `roomEnv.dispose()` 后全部 5 轮回收归 `0`。
3. **移动端点击 INP 优化**：初跑点击 SKU 卡后立即同步调用 WebGL 重绘，SwiftShader 下阻塞主线程达 `351.8 ms`；改为 DOM 立即渲染并 `requestAnimationFrame` 提交首帧后再异步同步 3D 模型后，实测点击 INP 降至 `17.9 ms`（点槽）/ `142.5 ms`（点品），均低于 `<= 200 ms`。
4. **GLB 魔数 + 头校验前置**：初版对 `glTF-corrupt` 先做 SHA-256 比对报 `sha256_mismatch`；前置 12 字节 GLB 2.0 头校验（magic + version===2 + byteLength）后准确区分 `glb_corrupt` 与合法文件错版的 `sha256_mismatch`。
5. **`SMART_MODEL_REGISTRY` 文件名合规**：`scripts/check_gates.sh:70` 禁止 `ag` 角色提交 basename 匹配 `SMART_MODEL_REGISTRY*` 的文件，因此登记草案以 `_trial/docs/ms_bus_registry_draft.md` 存放，待 L4 PASS 后由 Gemini 合入 `design/`。

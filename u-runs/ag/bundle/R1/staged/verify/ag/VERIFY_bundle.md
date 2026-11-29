# VERIFY_bundle · U1-bundle-R1 增补（v3.0 + 11/12/13）· 待落盘稿

> **落盘位置**：`verify/ag/VERIFY_bundle.md`。ag-u 分支无权写 `verify/`，所以这份是沙箱暂存稿；L4 PASS 后由 `ag/` 分支追加到正式文件（用户 2026-11-29 裁定）。
> 基线：L5@v02 · 方向单 `u-runs/ag/bundle/R1/U1_bundle_方向单.md`（SHEET_ID U1-bundle-R1）· 分支 `ag-u/bundle-U1`。
> **环境声明**：云端 VM 没有物理 GPU，所有 WebGL 都是 headless Chrome + **SwiftShader 软件光栅**（`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))`）。下表 FPS 是软件渲染下限，不是真机基准，不能当作真机结论。

## 1. 技术闸 A · `scripts/model_gate.py`（协议 12 §2）
- 方法：把 40 个 GLB 及其同目录 `MODEL_MANIFEST.json` 镜像到临时仓库的 `assets/3d/` 下，用**原版脚本**执行 `model_gate.py check <base> HEAD`。
- 范围：沙箱候选 D1/D6/D8 共 7 个；`_trial/D3` 占位 2 个（按规则免登记，但仍已登记）；主干 31 个（27 个 SKU、3 个 Child_Tray LOD、Bundle_MOTHER），主干部分使用暂存的 bounds 修正件与暂存清单。
- 结果：**`OK: model-gate passed`，EXIT=0**（`u-runs/ag/bundle/R1/gates/gate_A_model_gate.txt`）。

## 2. 技术闸 B · Khronos glTF-Validator 2.0.0-dev.3.10
- **修复前**：40 个文件共 **641 个错误**，0 个警告。全部属于 accessor `min/max` 与实际 float32 数据不一致（`ACCESSOR_MIN/MAX_MISMATCH`、`ELEMENT_OUT_OF_MIN/MAX_BOUND`），主干 SKU、Child_Tray 和沙箱件都有，根源是导出器写 bounds 时的精度问题（`gate_B_gltf_validator_before_fix.json`）。
- **无损修复**：`fix_accessor_bounds.py` 按实际存储的 float32 值重算 bounds，只改 JSON 块，**BIN 块逐字节不变**（脚本内断言）。逐文件记录见 `gate_B_bounds_fix_log.jsonl`。
- **修复后**：39 个文件（沙箱 9 个 + 暂存主干修正件 30 个）**0 错误 0 警告**（`gate_B_gltf_validator_after_fix.json`）。主干 Bundle_MOTHER 没有 accessor，修复前就是 0 错误。
- 主干 30 个修正件放在 `u-runs/ag/bundle/R1/staged/assets/3d/**`，待 U3/L4 后由 ag/ 分支替换（几何不变，sha 会变；清单已按修正件登记）。

## 3. 技术闸 C · 双引擎实测（three.js GLTFLoader r187 vendor ＋ react-three-fiber 8.18 / drei 9.122 `useGLTF`，three 0.181）
| 引擎 | 模型加载 | 降级（404 / 损坏 / 503 / >3 s） | 页面异常 |
|---|---|---|---|
| GLTFLoader（生产 vendor r187） | **40/40** | 4/4 回退海报，零白屏 | 0 |
| R3F `useGLTF` | **40/40** | 4/4 回退海报（ErrorBoundary + 3 s 计时），零白屏 | 0 |

关键件（800×600、DPR 1、90 帧；SwiftShader）：
| 模型 | 三角（运行时） | 材质 | Draw Calls | GLTFLoader 加载 / FPS | useGLTF 加载 / FPS |
|---|---|---|---|---|---|
| 主干 Child_Tray.glb（L5@v02） | 1,716 | 53 | 91 | 22.2 ms / 9.1 | 137.6 ms / 34.8 |
| D6 双合体 hybrid | 1,560 | 36 | 92 | 24.3 ms / 9.1 | 126.5 ms / 35.1 |
| **D8 材质合并 merged** | **1,560** | **12** | **27（相对主干 −70.3%）** | 14.4 ms / 9.1 | 135.3 ms / 36.8 |
| Bundle_MOTHER（主干 / D1） | 0 | 0 | 0 | 14.7 / 7.2 ms | 210.2 / 111.7 ms |

- 注 1：glTF-Validator 给出的 D6 三角数是 1,216，因为它按唯一网格计数，D6 里有共享网格的多个实例。运行时两个引擎实测都是 1,560（≤1,700，符合 E0）。
- 注 2：两个引擎的 FPS 差异来自 SwiftShader 下的 canvas 与像素管线差异，不代表引擎优劣。真机数据见 §6（待测）。
- 已知限制：D6、D8 的 lod1 和 lod2 是同一文件（sha 相同，1,368 tris），没有单独做 LOD2 减面。如实记录，留作后续追加项。
- 证据：`u-runs/ag/bundle/R1/gates/gate_C_dual_engine.json`。

## 4. D9 · worker-bundle 实机连通与 3 s 静默降级（已对齐 `contracts/ENDPOINTS.md` v3.5）
- Worker：`https://space-vanta-bundle.huzetao.workers.dev`（`BUNDLE-WORKER-010K`，`db:true`），`Origin: https://spacevanta.com`：
  - `GET /` ×10：全部 **200**，p50 **53.1 ms** / p95 **204.2 ms**。
  - `GET /bundle/pool?count=6` ×5：全部 **200**，p50 **1007.5 ms** / max **1390.1 ms**（`Cache-Control: public, max-age=60`），返回 **3 组实时套装 × 6 商品 = 18 款真实商品**。
  - `GET /bundle/offer?count=6` ×5：全部 **200**，p50 **38.0 ms** / max **51.2 ms**（实时周期 `01`，3 档折扣码 `SV-01-B1-3/4/6`）。
  - `GET /bundle/featured` ×5：全部 **200**，p50 **1168.0 ms** / max **1192.3 ms**。
  - `GET /bundle/set?collection=12277697814247571530271170&count=6` ×5：全部 **200**，p50 **985.5 ms** / max **988.8 ms**。
- CORS：放行 `https://spacevanta.com`，拦截非生产源（如 `127.0.0.1`），实测被拦截后静默降级。
- 浏览器 8 个场景（生产 `sv-core.js` + D9 模块 + D3 自动挂载适配器 + vendor three r187）：
  - **真实数据挂载（A2/A3/A4）**：3 组实时套装（`Coffee & Breakfast Rituals`、`Crafted Treats & Wholesome Snacks`、`Everyday Essentials`）全部 **`live_6_of_6`**，6 格 `bay_1..bay_6` 全部 `min.y = 0.00000`，同时拉通实时折扣码 `SV-01-B1-6`（7%），零白屏、零 undefined、零 "· ·"、零页面异常。
  - **降级链路（A1/C/D/E/F）**：非生产源 CORS、模拟 4.5 s（**3001 ms 中止**）、HTTP 503、200 HTML 畸形、未配置端点，全部静默回退 `degraded_vp5`，零白屏、零页面异常。
- 如实记录两项集成发现：
  1. `BUNDLE-WORKER-010K` 当前商品项返回 Shopline 字段（`id/title/image/url/variantId/available/mode/options`），暂不含 `glb`/`mProtoId`，3D 挂载目前按 `MODEL_MANIFEST.json` 动态清单映射，待 Worker 补字段后直读。
  2. 主干合入的新版 `web/public/sv-dna/sv-core.js` 未把 `data-models-base` 挂到 `SV.config.modelsBase`（`sv-dna-body.html` 有输出该属性）；D9 驱动已兼容从 `[data-sv-dna]` 回读。
- 结论：**LIVE_PASS**。证据：`u-runs/ag/bundle/R1/D9/d9_live_report.json`。

## 5. D4 · 默认 R2 `sv-models`（https://assets.spacevanta.com/m/bundle/*，禁 r2.dev）
- 31 个登记键做只读 GET：**1 个 200，30 个 404**。
- 唯一 200 的 `m/bundle/child/lod0/Child_Tray.glb`（79.5 ms）是**旧版**：46,416 B，sha `833cbc4d…`，主干是 154,996 B。
- 缺失：lod1、lod2、9 款 SKU×3、Bundle_MOTHER。
- 对象头：`content-type: application/octet-stream`、`cache-control: max-age=31536000`、`access-control-allow-origin: https://spacevanta.com`。
- `git grep r2.dev`（web/、assets/、u-runs/ag/）：0 处违规。
- 需要用户按 `staged/assets/3d/**/MODEL_MANIFEST.json` 上传（协议 11 §6）；Content-Type 改为 `model/gltf-binary` 属于默认外配置，需走 CFOPS。
- 证据：`u-runs/ag/bundle/R1/D4/d4_r2_live_report.json`。

## 6. D6 · 高 DPI 真机 70° SV 特写（未完成，如实标注）
- 云端没有物理 GPU，**真机验证尚未完成**。已备 `u-runs/ag/bundle/R1/D6/hidpi_real_device_verify.html` 一键验真页，并保留 `track/TRACK_bundle_U1_R1_D6_hidpi.md`（STATUS: HANDOVER → Cursor `cu-u/bundle-U1`，SCOPE `u-runs/cu/bundle/R1/D6_hidpi_gpu/`，FOLLOWUP 20k）。也可以由用户在 Retina 或高 DPI 手机上打开签收。
- SwiftShader 侧证据（DPR 3x，8 帧微摆，尖峰像素 0.1187%）只作参考，不代表真机结论。

## 7. D1 · 品牌词与默认市场
- 默认市场：旧版 `sv-core.js` 回退 `en-us` → `us`；对齐主干 `a5d4643` 后，`web/theme.config.json` 中 `sv_default_market` 为 `"hk"`，需按全站口径确认默认市场是 `us` 还是 `hk`。
- 品牌词（`design/BRAND_TERMS.json`：SpaceVanta / Space Vanta）：web/ 下渲染文本共 8 处，**7 处缺 `translate="no" class="notranslate"`**。已备补丁 `staged/patches/D1_brand_notranslate.patch`（5 处静态文本，`git apply --check` 通过）。打补丁后剩 2 处是 hero-bridge 的设置默认值，需要 L5 决定（CR R4）。
- 证据：`D1/d1_brand_market_audit.json`、`D1/d1_brand_audit_after_patch.json`。

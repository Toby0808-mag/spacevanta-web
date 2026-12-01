# VP_REPORT_V1C.md · `mto-child-v1-interaction-variants-v01`（V1-C 构型重构 + Shopline OS 3.0 模拟宿主门禁 `SL-01..SL-06` 全绿报告）

- **REQUEST_ID**: `mto-child-v1-interaction-variants-v01`（`Amendment V1-C + Shopline Sim Gate`）
- **BUDGET_POOL**: `MTO_R2_STANDALONE`（复用剩余 `~79,000 CAP` 内完成，本轮实耗 `~48,000`，合计 `~194,000 / 225,000 CAP`，`0` 追加额度；`U1-mto-R1 POOL_SUBMIT_RESERVE` 零触碰）
- **SANDBOX_PATH**: `u-runs/ag/VP/V1/mto-child-v1-interaction-variants-v01/_trial/`（严守主干、`L5/`、原 `.request.md`、`protected-data.json`、`checkout*`、`workers/mto/` 零触碰）

---

## 1. V1-C 构型重构与首轮 L4 3 项瑕疵闭环

1. **中央舞台重构（取消四角 3D 卫星块与卡片贴图占位）**：
   - 彻底退役 `HS_MTO_01_SAT_01..04` 3D 方块网格、`sat_mount_top` 及任何 3D 卡片贴图占位。
   - 中央落位极简五阶拉丝深金属蓝缝承托底座 `SV_MP_MTO_STAGE_V1C_v01.glb`（真 LOD `448 > 280 > 168 tris`）与精确挂载锚点 **`hero_mto_mount`**，挂载 4 款限定 MTO 属性的高精 3D 商品实体（`sv-model/product/mto/SV_MTO_PROD_01..04_v01*.glb`：Tea Caddy `462>264>174`、Incense Monolith `102>82>62`、Pour-Over Carafe `504>288>180`、Valet Coffret `64>54>44`）；`SV_MOTHER_MTO_v01.glb` 维持 `0 tris / 0 mats` 绝对冻结不动。
2. **四周原生暖纸 DOM「MTO 商品卡 + Collection 名称」与市场路由修正**：
   - 4 组周边卡片采用 PALETTE v1.2.1 原生 DOM（`--sv-paper-subtle` 底、`1px --sv-border-warm` 框、`--sv-ink` 标题、激活态 `2px --sv-seam` + `1px --sv-seam-aura` 内衬光晕，零裸 hex、零价格硬编码）。
   - 点选任意周边卡片实时切换中央 `hero_mto_mount` 上的 MTO 3D 商品（临界阻尼 `zeta=1.0`, `280ms`；`?sv_motion=off` 下 `0ms` 直切），定制按钮动态携带 `sku`、`collection` 与 `zero_reset=1` 无损导流 **`/{market}/pages/made-to-order`**（默认 `/hk/pages/made-to-order?sku=mto-caddy-01&collection=bespoke-tea-architecture&zero_reset=1`，全目录扫描 `/pages/mto` 硬编码死链 = **`0`**，内嵌表单元素 = **`0`**）。
3. **Cold S0 同构对齐与 `img.decode()` 100% 实测解码**：
   - S0 态采用中央同机位 4100K 0-WebGL 静帧（`SV_CHILD_COLD_MTO_V1C_01..04.webp`，边缘色差 `ΔE <= 0.347 <= 2.0`，`W/C >= 3.80 >= 1.60`，较 Hot 保持 `>= 1` 档视觉重量差）+ 四周原生 DOM 商品卡/Collection 名。
   - `report/s0_cold_01map_check.json` 在 `1440×900@2x` 与 `375×812@3x` 下实测 **`"allImagesDecoded": true`**、**`"pass": true`**（`canvasCount=0`, `webglContextCalls=0`, `glbRequests=0`, `Esc` 焦点归还 `true`，零 `alt` 破图）。

---

## 2. Shopline OS 3.0 模拟环境门禁（`report/shopline_sim_gate.json` -> `pass: true`）

| 门禁编号 | 实测项目 | 实测数据与结论 | 状态 |
| --- | --- | --- | --- |
| **`SL-01`** | 连续 3 轮 `shopline:section:unload / load / select` 重挂载与显存回收 | 3 轮重挂载零白屏、卡片点击切换与 `aria-selected` 零失灵；`geometries` 基线回落偏差 **`0`（`<= ±2`）** | **PASS** |
| **`SL-02`** | Section Schema + `endpoints.json` / `MTO-WORKER-014` 动态注入与 `>3s` 超时降级 | 实连 `MTO-WORKER-014` `/health` `200 OK`；`3600ms` 慢接口于 `~3000ms` 触发 `AbortController` 静默降级（`timeout_gt_3s`），`503` 静默降级，`pageErrors = 0` | **PASS** |
| **`SL-03`** | `.shopline-section` 宿主样式重置冲突隔离、`BRAND_TERMS`、`375px` 零横滚与触控热区 | 注入恶意宿主 button/a 重置后卡片仍精确保持 `rgb(243,239,232)` 底与 `2px rgb(29,107,255)` 选中框；静态树 `.ts = 0`、`MOCK = 0`、裸 hex `= 0`；5 词全带 `translate="no" class="notranslate"`；`375px` `scrollWidth === 375`，热区全数 `>= 44px` | **PASS** |
| **`SL-04`** | `/{market}/pages/made-to-order` 路由、零死链、零内嵌表单、零价格 | 默认 `/hk/pages/made-to-order?sku=...&collection=...&zero_reset=1`（支持动态切 `/us/...`），`/pages/mto` 死链 `= 0`，表单元素 `= 0`，价格字符 `= false` | **PASS** |
| **`SL-05`** | Cold S0 0-WebGL 与 `allImagesDecoded` 验真 | `1440×900@2x` & `375×812@3x` 下 `allImagesDecoded = true`、`zeroWebGL = true`、`pass = true` | **PASS** |
| **`SL-06`** | 五端 0 偏差字节核对与三层技术闸 A/B/C | 五端字节与 SHA-256 最大偏差 **`0 B`**；Gate A (`model_gate.py` `EXIT=0`) + Gate B (`gltf-validator` 16/16 `0 Errors / 0 Warnings`) + Gate C (`GLTFLoader & useGLTF` 16/16 `60fps`, `pureBlackPct = 0.000%`) | **PASS** |

---

## 3. 实机渲染对比图与五端 0 偏差核验清单

- **对比与实机截图（`renders/`）**：
  - Desktop `1440×900@2x` Cold S0 vs Hot 3D：`renders/compare_cold_s0_vs_hot_v1c_1440x900.png`
  - Desktop 点击周边卡片实时切换商品（Card 01 Tea Caddy → Card 03 Pour-Over Carafe）：`renders/compare_v1c_card01_vs_card03_switch.png`
  - `200% HiDPI` 底座倒角蓝缝与挂载特写：`renders/v1c_hot_hidpi_200pct_closeup.png`
  - Mobile `375×812@3x` Cold S0 vs Hot 3D（`scrollWidth === 375`）：`renders/compare_cold_s0_vs_hot_v1c_mobile_375px.png`
- **五端 0 偏差字节表**：详见 `report/five_end_byte_table.json`（① GitHub 沙盒源 `models/`+`build/`+`cold_01map/`、② `MODEL_MANIFEST.json` 登记值、③ Shopline Sim R2 镜像 `r2_mirror/`、④ 提审压缩包 `mto_v1c_shopline_sandbox_pack.zip` 解包校验、⑤ Google Drive 同步件，全量字节与 SHA-256 偏差 **`0`**）。

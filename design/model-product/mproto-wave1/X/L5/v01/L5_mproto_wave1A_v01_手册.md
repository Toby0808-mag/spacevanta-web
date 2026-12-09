# L5_mproto_wave1A_v01_手册.md（空间 1 · Wave 1A 商品模型施工对齐手稿 · L5@v01 · 动态基底母版 5+1 升格 & 场景核心器物 6 款真立体化定型版）

**身份声明（SpaceVanta 总协议 v3.0 · Gemini 设计协议 v3.0 · 模型与智能模型设计协议 v2.0 · 软特效设计协议 v2.0 · 全局协议 v2.0 · 交付与对接协议 v2.0 · 模型资产与全局驱动层协议 v1.0 · 路径配置协议 v1.0 · 配额纪律协议 v5.0 · 分级与资源工具协议 v1.0 · 业务对齐 `SV-SPEC-01..04-v2.1`）**：
本文件为 **空间 1 · Wave 1A（`sv-models/商品模型/mproto-wave1`：`5+1` 套动态 `Auto M-Proto` 参数化基底母版升格 + `6` 款主力场景核心器物 `C-02` 半剖真立体化重塑 + `7` 张同源 `Cold P2` 俯视静帧卡 + `/en-ca/` 首月 `16` 款非食饮单品级门控与 Pool 2 词条合规校准）** 在走完 `L1 -> L2 -> L3 -> L4 (L4_RESULT: PASS)` 后的**唯一不可变工程施工与终审交付依据**。唯一工程施工总方 **Antigravity**（算力不足经 `TRACK` `STATUS: HANDOVER` 接管时 **Cursor**）必须严格照本手稿执行；PR、`VERIFY` 与 `FINAL.md` 必须锚定 **`L5@v01`**。

**不可变版本规则（`00 §5-1` & `11 v2.0 §4`）**：本 **`L5@v01`** 落盘后永久封存、永不删除、永不就地修改；前序已封板的 Bundle 序列 A `L5@v01..v03`、序列 B `L5@v01..v02` 及 MTO 序列 A `L5@v02` 保持字节级零触碰；后续任何调整须走新申请并新增 `L5@v02`。

---

## 1. 范围、精度档、配额包干与三端固定物理路径

### 1.1 对象分级、r1 档定义与配额上限
- **对象类型与精度档（`17 v1.0 §1–§2` & `02 v2.0 §1`）**：
  - `KIND: M-P`（商品模型 · 槽位级微缩工业标本与动态参数化基底）；
  - **交付精度档**：**`r1`（基线细节与真实剪影达标）**；`MODEL_MANIFEST.json` 中 `r_tier` 统一严格登记为 **`"r1"`**（守规则 `r-2`）；
  - **热点口径**：单子件 `hotspot_min = 0`（子件 `.glb` 内不自建独立热点体系，100% 依托宿主 `Child_Tray_B` 已锁定的 `HS_BAY_GRID` 射线碰撞体联动 `What Arrives` 双态覆标抽屉 `T4-A/B` 与 `G-0` 只读质检编号条）；
  - **降级链**：`r1` 自包含 `.glb` → 同源离线 4000–4200K 无白边 `Cold P2` RGBA WebP 俯视静帧卡（`320×320`）→ 暖纸浅压印品名铭牌（贴图异常兜底）；
  - **区域与强度归属（`03 v2.0 §3.3A z-2`）**：托盘槽位展示层归属 `Z3 / Z4`（直接复用宿主既有 `svfx-bundle-tray-b`，本单**不新增任何 `SFX` 特效 ID、不向 `.glb` 烘入任何动态光效**）；加购按钮、价格、Routine Saving 折扣与运费门槛展示严格归属 **`Z1 成交区` · 最高允许强度 `I0`（零动画、零数字滚动、零请求阻塞）**。
- **配额分类与 Standard 单次护栏（`15 v5.0 §1 / §6`）**：
  - `ASSET: B-r1` · `CLASS: PRECISION` · 施工包干上限 **`<= 1.80%`（`7,560,000` token）/ `<= 16` 步**（`OVER_STANDARD: 否`，严格压在 `2.00% / <= 20 步` Standard 封顶内，计入 AB 共享周池 `30%`，严守 `5h < 15%` 滑动窗口闸，完工追加 `quota/LEDGER.md`）；
  - **变体说明（`06 v1.0 §3-7`）**：默认交付前跑一轮变体的规则仅针对网页模版（`KIND: W`）；本单属 `KIND: M-P` 新建节点 `L5@v01` 基线交付，按本手稿一次施工达标即可，无需捆绑额外 `V1`。

### 1.2 三端固定交付树与 Shopline OS 3.0 实机代码路径（对齐 `11 v2.0 §2` & `13 v1.0`）
- **三端终态 `TREE_PATH`**：`sv-models/商品模型/mproto-wave1/X/X/L5@v01/正式交付/`
- **仓库设计保护区路径**（仅限独立 `design/` 分支写入，`ag/*` 严禁触碰）：
  - `design/model-product/mproto-wave1/X/L1..L4/` 及 `design/model-product/mproto-wave1/X/L5/v01/L5_mproto_wave1A_v01_手册.md`
  - 同步镜像：`sv-models/商品模型/mproto-wave1/X/X/L1..L5@v01/`
- **仓库模型资产与 Shopline OS 3.0 生产落位路径**（严禁修改 `web-paths.json`）：
  1. **通用动态基底源目录（`5+1` 套 `.glb`）**：`assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/`（配 `MODEL_MANIFEST.json`、`SHA256SUMS.txt`）
  2. **Hero 商品子件源目录（`6` 款重塑 `.glb` + 既有 `24` 款保留，合计 `30` 款）**：`assets/3d/products/bundle_B_mproto/`（冷图源：`assets/3d/products/bundle_B_mproto/cold/`，配 `MODEL_MANIFEST.json`、`SHA256SUMS.txt`、`asset.json`）
  3. **主题静态冷图目录**：`web/public/bundle-mproto-cold/`（存放 `320×320` 无白边 `Cold P2` RGBA WebP）
  4. **全局货源适配隔离区**：`web/public/sv-driver/catalog-adapter/`（`CatalogFeedAdapter.js`、`catalog-bundle-seed.v1.json`、`schema.v1.json`）
  5. **全局单文件 3D 舞台引擎**：`web/public/sv-driver/sv-glb-stage.js` 修改后通过 `T08 / esbuild` 重新编译单文件产物 `web/public/sv-driver/sv-glb-stage.bundle.js`
  6. **多语言与区块词条校准**：`web/i18n/*.json`、`web/i18n/*.schema.json` 及关联 Bundle/Scene 区块模板（清零蜂蜜残留词，采用 OS 3.0 双引号 Sline 语法，零 `| default:` 过滤器）

---

## 2. `ASSET_MAP`：12 个 `.glb` 逐件几何包络、拓扑预算与防畸变 UV 施工规范

宿主 `Child_Tray_B.glb` 单层 6 格净空锁定为 `80.0 × 86.0 × 28.5 mm`（闭盖 `0°` 内顶面高度 `28.5 mm`）。本单全量 `12` 个新增/升级 `.glb` 必须为 **自包含 glTF 2.0 二进制文件（禁外链 `.bin/.png`）**、**水密二流形（`nonManifoldHalfEdges === 0`、`boundaryHalfEdges === 0`）**、**严格贴底 `bbox.min.y === 0.0000 m`**。

### 2.1 任务组 A：`5+1` 套动态 `Auto M-Proto` 参数化基底（`r_tier: "r1"` · `l5_budget_bytes: 8192`）

| 资产文件名 | `formFactor` 枚举键 | R2 正式权威键（兼容无 `sv-model/` 根映射双写） | 锁定外包络 `W × D × H` (mm) | 面数区间 / 材质槽 | `C-02` 几何微结构与独立 `MAT_AUTO_LABEL` 防拉伸 UV 硬规范 |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **`SV_MPROTO_BASE_pouch.glb`** *(升级 v1.1)* | `"pouch"` | `sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_pouch.glb` | `65.0 × 72.0 × 18.4`<br>*(上限 `<=76×82×26.5`)* | `64–112 tris`<br>`2–3` 槽 | 底部自立风琴内折角 + 微充氮弧腹 + 顶部 `3.0 mm` 扁平热封压边条 + 右上侧 `1.5 mm` 易撕微缺口；`MAT_AUTO_LABEL` 独立平面/UV 居中锁定 `48.0 × 48.0 mm` 方框，白底方图贴入时不覆盖热封边。 |
| **`SV_MPROTO_BASE_tin_jar.glb`** *(升级 v1.1)* | `"tin_jar"` | `sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_tin_jar.glb` | `54.0 × 54.0 × 22.4`<br>*(上限 `<=76×82×26.5`)* | `72–120 tris`<br>`2–3` 槽 | `20` 段圆柱罐体 + 顶部 `1.8 mm` 卷边金属压盖阶梯外环 + 微内凹顶心；`MAT_AUTO_LABEL` 仅映射罐顶中央 `⌀42.0 mm` 圆盘标贴面，金属压盖环完全外露不贴图。 |
| **`SV_MPROTO_BASE_stick_box.glb`** *(升级 v1.1)* | `"stick_box"` | `sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_stick_box.glb` | `56.0 × 74.0 × 20.6`<br>*(上限 `<=76×82×26.5`)* | `48–96 tris`<br>`2–3` 槽 | `R1.5` 微倒角竖向纸盒 + 顶盖开启折痕 `0.4 mm` 几何暗槽；`MAT_AUTO_LABEL` 映射为横跨盒腹的 `56.0 × 44.0 mm` 特种棉纸腰封（露出上下原纸盒端与折痕）。 |
| **`SV_MPROTO_BASE_craft_box.glb`** *(升级 v1.1)* | `"craft_box"` | `sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_craft_box.glb` | `66.0 × 74.0 × 19.6`<br>*(上限 `<=76×82×26.5`)* | `52–104 tris`<br>`2–3` 槽 | 原浆牛皮器物硬盒 + 前缘半圆形拇指扣凹槽；`MAT_AUTO_LABEL` 映射为居中偏下的 `50.0 × 50.0 mm` 档案规格签牌位，避开前缘指扣槽。 |
| **`SV_MPROTO_BASE_flat_case.glb`** *(升级 v1.1)* | `"flat_case"` | `sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_flat_case.glb` | `70.0 × 76.0 × 14.8`<br>*(上限 `<=76×82×26.5`)* | `52–100 tris`<br>`2–3` 槽 | 天地盖双层套合扁礼盒，侧壁中部留 `1.2 mm` 套合阶差腰线；`MAT_AUTO_LABEL` 映射为纵向居中 `46.0 × 76.0 mm` 礼盒封条腰封。 |
| **`SV_MPROTO_BASE_tasting_sachet.glb`** *(新增 v1.0)* | `"tasting_sachet"` | `sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_tasting_sachet.glb` | **`42.0 × 48.0 × 9.8`**<br>*(硬上限 `<=44×50×11.0`)* | `56–96 tris`<br>`2–3` 槽 | 专供第 6 格 `T3-A`（`+$0 Privilege` 随箱免费试吃位）的枕式单粒迷你小袋，前后两端带 `3.5 mm` 锯齿压纹热封翼，中央 `30.0 × 30.0 mm` `MAT_AUTO_LABEL` 方标位。 |

### 2.2 任务组 B：`6` 款主力场景核心器物真立体化重塑（`r_tier: "r1"` · `l5_budget_bytes: 32768`）

覆盖替换 `assets/3d/products/bundle_B_mproto/` 中原有的 `44 tris` 伪方盒版本（其余 `24` 款既有 Hero 字节级原封不动保留）：

| SKU | 资产文件名 | R2 正式权威键（保留 `compat_key` 兼容） | 锁定外包络 `W × D × H` (mm) | 面数区间 / 材质槽 | `C-02` 半剖工业标本几何拆解要点 |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **`P4-06`** | `SV_MPROTO_P4_06_lod2.glb` | `sv-model/product/p4-06/SV_MPROTO_P4_06_lod2.glb` | `72.0 × 54.0 × 25.6`<br>*(盖余量 `+2.9mm`)* | `180–360 tris`<br>`3–4` 槽 | 双层镂空极窄原竹横档阶梯架（上窄下宽）+ 左右哑光深金属梯形窄侧架 + 右下侧架激光暗刻极简 `SV` 标位 + 底部窄暖纸签。 |
| **`P4-04`** | `SV_MPROTO_P4_04_lod2.glb` | `sv-model/product/p4-04/SV_MPROTO_P4_04_lod2.glb` | `64.0 × 70.0 × 17.8`<br>*(盖余量 `+10.7mm`)* | `160–320 tris`<br>`3–4` 槽 | `R4` 圆角哑光深金属扁机身 + 居中抬高 `1.5 mm` 的方形暖墨防滑硅胶隔热称盘垫 + 前缘 `25°` 斜切静态读数暗窗 + 双实体微凸圆键。 |
| **`P5-08`** | `SV_MPROTO_P5_08_lod2.glb` | `sv-model/product/p5-08/SV_MPROTO_P5_08_lod2.glb` | `70.0 × 76.0 × 25.8`<br>*(盖余量 `+2.7mm`)* | `240–480 tris`<br>`3–4` 槽 | 同源蒸馏自 MTO `SV_MTO_PROD_P508_v02_lod2`：`10.0 mm` 高半开激光刻印桐木盒底座 + 左侧带手工茶嘴豁口的德化暖白微斑釉茶碗 + 右侧斜卧水密竹茶筅轮廓。 |
| **`P5-04`** | `SV_MPROTO_P5_04_lod2.glb` | `sv-model/product/p5-04/SV_MPROTO_P5_04_lod2.glb` | `68.0 × 76.0 × 13.6`<br>*(盖余量 `+14.9mm`)* | `160–280 tris`<br>`3–4` 槽 | `R4` 倒角暖灰微孔硅藻土厚板 + 顶面 3 道平行微导流凹槽 + 左侧 `20.0 mm` 暖纸半腰封 + 右下角齐平镶嵌拉丝深金属 48h 激光微铭牌。 |
| **`P2-09`** | `SV_MPROTO_P2_09_lod2.glb` | `sv-model/product/p2-09/SV_MPROTO_P2_09_lod2.glb` | `56.0 × 68.0 × 25.4`<br>*(盖余量 `+3.1mm`)* | `180–340 tris`<br>`3–4` 槽 | 圆角扁方轻铁罐（顶缘带防变形卷边压筋）+ 右上角偏置凸起 `4.2 mm` 防滴漏罗纹旋盖油嘴 + 中部环绕东莞仓英文营养过敏原覆标暖纸宽腰封。 |
| **`P5-02R`** | `SV_MPROTO_P5_02R_lod2.glb` | `sv-model/product/p5-02r/SV_MPROTO_P5_02R_lod2.glb` | `68.0 × 74.0 × 17.4`<br>*(盖余量 `+11.1mm`)* | `160–320 tris`<br>`3–4` 槽 | 榫卯扁方木盒顶盖向右平推微开 `25%`（带 48h 激光刻印区），内露特种暖纸十字隔衬与整齐排列的深焙纯可可脂无乳黑巧方砖。 |

### 2.3 任务组 C：`7` 张同源 `Cold P2` 俯视静帧卡重烘规范
- **产出清单**：`SV_MPROTO_P4_06_cold_p2.webp`、`SV_MPROTO_P4_04_cold_p2.webp`、`SV_MPROTO_P5_08_cold_p2.webp`、`SV_MPROTO_P5_04_cold_p2.webp`、`SV_MPROTO_P2_09_cold_p2.webp`、`SV_MPROTO_P5_02R_cold_p2.webp` 及新增试吃卡 `SV_MPROTO_TASTE_SACHET_cold_p2.webp`，同步落位 `assets/3d/products/bundle_B_mproto/cold/` 与 `web/public/bundle-mproto-cold/`。
- **光学与防白晕硬指标**：分辨率 `320 × 320 px` RGBA WebP；采用同源 `4000–4200K` 五面柔光暖棚离线渲染；透明背景清除底色必须设为深金属零 Alpha（防预乘白晕），实测四周边框 `borderAlphaMax === 0`、边缘近白像素占比 `=== 0.0%`、`pureBlackPct === 0.00%`、相对 3D 实时帧色差 $\Delta E_{2000} \le 2.0$。

---

## 3. 令牌清单、DNA 强度档与材质使用部位规范（对齐 `RES-01` · 零裸色值）

施工方在所有 CSS、JS、HTML、Sline 模板与配置文件中**只准引用 `var(--svd-*)` / `var(--sv-*)` 语义令牌**，严禁写入任何裸色值（`STRICT_HEX=1` 强制扫描）：

| 语义令牌名称（设计层 / 骨架层） | 授权强度角色 | 允许使用的模型材质槽或宿主 DOM 部位 | 严格禁止项与光学护栏 |
| :--- | :--- | :--- | :--- |
| `var(--sv-paper)` / `var(--svd-paper)` | `E0` 锁定主暖底 | `MAT_AUTO_LABEL` 特种棉纸腰封底衬、`P5-02R / P5-08` 盒内隔衬、贴图失败时的压印品名铭牌底、双态覆标抽屉内卡背景 | 严禁被季节皮肤改色；保持无涂布棉纸高粗糙度（`Roughness 0.85–0.90`）。 |
| `var(--sv-paper-subtle)` / `var(--svd-paper-subtle)` | `E0` 锁定次暖底 | 原浆牛皮盒体、`pouch / tasting_sachet` 哑光纸塑袋底、`P5-04` 硅藻土暖灰石基调层、抽屉外框背景 | 严禁偏冷灰蓝。 |
| `var(--sv-ink)` / `var(--svd-ink)` | `E0` 主文字与深暖墨 | 正文、标题、**普通小号超链接（必配 `text-decoration: underline`）**、`P4-04` 防滑硅胶隔热称盘垫、激光蚀刻凹槽暗字 | 严禁退化为纯黑（`pureBlackPct === 0.00%`）。 |
| `var(--sv-gunmetal)` → `var(--sv-silver)` / `var(--svd-gunmetal)` → `var(--svd-silver)` | `E1` 功能金属件（子件单格 `<= 11.5%`） | 仅限 `P4-06` 细侧架、`P4-04` 秤壳、`P5-04` 激光微铭牌、`P2-09` 轻铁罐卷边及 `tin_jar` 压盖阶梯环 | 严守 `metalRampGuard`：`var(--sv-silver)` 仅允许出现在金属渐变末端 `18%`；`var(--sv-silver)` 绝不承载文字。 |
| `var(--sv-seam)` + `var(--sv-seam-aura)` / `var(--svd-seam)` + `var(--svd-seam-aura)` | `E0 / E1` 宿主焦点接缝 | 仅用于宿主选中槽位焦点框与托盘合盖封箱线（压在枪灰面时必叠 `var(--sv-seam-aura)`） | **子件 `.glb` 本体内部禁用蓝色接缝光与光晕（面积 `=== 0.0%`）**，杜绝食物区蓝光污染；`var(--sv-seam)` 严禁用于小号正文或普通链接。 |
| `var(--sv-sage-tint)` | 检定合格印记底色 | 仅用于 `G-0` 只读质检编号定心条与 `Ship Together` 合发轻提示条背景 | 不用于染绿商品三维本体。 |

- **暖冷配平硬红线**：单子件暖相材质面积 `>= 88.5%`，装满 6 格后完整舞台暖冷比实测须满足 **`W/C >= 2.51`**（远高于全站 `1.60` 底线）。

---

## 4. 全局驱动层、`CatalogFeedAdapter` 与连接台账规范（对齐 `10 / 12 / 13`）

### 4.1 `CatalogFeedAdapter` 与 `schema.v1.json` 四项升级
1. **`formFactor` 枚举扩充**：在 `web/public/sv-driver/catalog-adapter/schema.v1.json` 的 `formFactor` 枚举中正式加入 `"tasting_sachet"`；在 `sv-glb-stage.js` 基底解析映射表绑定 `tasting_sachet -> SV_MPROTO_BASE_tasting_sachet.glb`（并重编 `sv-glb-stage.bundle.js`）。
2. **`/en-ca/` 加拿大首月 `16` 款纯器物单品级门控（`D-01` 合规硬锁）**：
   - 在 `CatalogFeedAdapter.js` 中，当 `market === 'ca'` 且主题设置 `sv_ca_phase1_nonfood_only !== false` 时，强制执行单品级过滤：**`item.edible === false && (item.pool === 'pool_4' || item.pool === 'pool_5')`**；
   - 确保精确返回 **`16` 款合规非食饮 SKU**（`Pool 4` 全员 `P4-01..P4-09` 共 `9` 款 + `Pool 5` 器物 `P5-01, P5-03R, P5-04, P5-05, P5-07, P5-08, P5-09` 共 `7` 款），**100% 拦截 `Pool 5` 食饮项 `P5-02R`（无乳黑巧木盒，`edible: true`）与 `P5-06`（48h 现烘咖啡豆，`edible: true`）**；
   - `/en-ca/` 路由下，第 6 格 `T3-A` 自动抑制食饮试吃包 `P3-01-TASTE`，直接展示纯器物满 6 格解锁 `{{ROUTINE_SAVING_6PC}}` 增益提示。
3. **第 6 格试吃子件绑定**：在非加站市场（如 `/en-us/`、`/en-gb/`、`/en-hk/`），5 件主力 Scene 默认第 6 格 `T3-A`（`+$0 Privilege` 随箱试吃位）绑定单颗 5.5g `P3-01-TASTE`，采用 `renderTier: "auto_mproto", formFactor: "tasting_sachet"` 渲染迷你枕式锯齿袋。
4. **Pool 2 英文副标题蜂蜜残留词清零**：扫描并更新 `catalog-bundle-seed.v1.json`、Bundle/Scene 区块模板及全量 `web/i18n/*.json`，将旧稿残留的挤压蜂蜜表述彻底替换为 **`low-GI coconut sugar`**（全仓扫描残留词命中数必须 `=== 0`）。

### 4.2 `MAT_AUTO_LABEL` 运行时防畸变贴图合成契约
- `sv-glb-stage` 在克隆任一 `SV_MPROTO_BASE_*.glb` 并将 `textureThumbUrl` 贴入 `MAT_AUTO_LABEL` 时，强制设置 `colorSpace = SRGBColorSpace`、`roughness = 0.85`、`metalness = 0.0`，采用居中 `1:1` 等比裁切/留白适配（禁止将正方形外部白底图横向拉伸或溢出覆盖热封压边条与金属卷边环）。
- 若 `textureThumbUrl` 为空、加载 `404`、跨域失败或 `>3000ms` 超时，立即在 `MAT_AUTO_LABEL` 生成离线 Canvas 暖纸浅压印品名缩写铭牌（`isFallbackNameplate: true`），零黑块、零控制台未捕获报错。

### 4.3 R2 存储键、无中断兼容与 `links/LINKS.md` 登记
- **R2 存放与双键兼容（`12 §3`）**：`MODEL_MANIFEST.json` 权威 `key` 统一写规范前缀 `sv-model/assets/bundle/B/mproto-base/...` 与 `sv-model/product/<sku>/...`，`models_base` 锁定 `"https://assets.spacevanta.com/"`、`in_repo: true`、`r_tier: "r1"` 并写入对应 `l5_budget_bytes`（基底 `8192`、Hero `32768`）；在 CFOPS 缓存规则完备前保持 `resolveR2` 新旧双前缀兼容回退，严禁出现 `r2.dev`。
- **`links/LINKS.md` 登记（`12 §5`）**：新增/刷新 `mproto-wave1A-bases`（指向 `SV_MPROTO_BASE_tasting_sachet.glb` 等 6 套基底，`LINKED`）与 `mproto-wave1A-heroes`（指向重塑 `P4-06 / P4-04 / P5-08 / P5-04 / P2-09 / P5-02R` 立体标本，`LINKED`）；`catalog` 维持 `DEFERRED`（`defer_id: catalog-feed`），通过 `scripts/links_check.py`。

---

## 5. `FLOWCONTRACT`（固定八节运行闭环）

1. **入口**：`/{market}/pages/bundles`（`bundle_standalone`）、`/{market}/pages/routines/*`（`scene_hybrid`）及首页融合展区。
2. **前置**：首屏 `S0` 同步直出静态 DOM 与 `T1-A` 海报（`0 WebGL / 0 GLB`）；解析 URL `/{market}/` 前缀与 `sv_ca_phase1_nonfood_only`、季节开关后初始化 `CatalogFeedAdapter`。
3. **主流程**：用户升维进入 `S3` 热态托盘或打开独立工作台 → `sv-glb-stage` 按槽位 SKU 并行加载 `6` 款 `C-02` 真立体器物标本、既有 `24` 款 Hero 或克隆 `5+1` 套 `v1.1` 参数化基底合成居中棉纸腰封 → 点击槽位 `CLS = 0` 刷新 `T4-A/B` 原袋/覆标对照抽屉与 `G-0` 质检编号条。
4. **市场与季节分支**：`/en-ca/` 仅激活 `16` 款非食饮器物并隐藏食饮试吃包；5–9 月高温季自动执行 `P3-03 -> P3-06` 热敏换品；`?sv_season=off` 回归默认接缝本色。
5. **失败与 3000ms 静默降级**：任一子件 `.glb` 遭遇 `404 / 503 / 损坏 / >3000ms` 超时，立即回退对应 `320×320` `Cold P2` 俯视静帧卡（母盒舞台级异常则退 `T1-A` 海报）；贴图异常退暖纸压印铭牌；空 Shopline Handle 仅置灰结账按钮。
6. **退出与显存回收**：视图切离或静置 `60s` 触发显式 `geometry.dispose()` 与 `material/texture.dispose()`，几何与纹理内存计数回归基线。
7. **成交禁区与连点幂等**：点击 `Add This Bundle` 遵循 `Z1 / I0` 零动效异步直发请求（3 连点幂等防重），伴随宿主托盘 `<=480ms` 合盖封印（全员 `maxY <= 26.5 mm` 零穿盖；`?sv_motion=off` 下 `0ms` 直切闭合）。
8. **遥测边界**：仅记录非 PII 渲染指标（`renderTier`、`formFactor`、`isFallbackNameplate`、`caNonFoodCount: 16`、`llmCallsCount: 0`）。

---

## 6. 授权工具白名单与 10 项工程验收硬闸门（写入 `verify/ag/VERIFY_mproto_wave1A_v01.md`）

- **授权登记工具（`delivery/ag-mproto-wave1A-v01/TOOLS.md` 限引编号）**：`T01, T02, T03, T04, T05, T06, T08, T09, T10, T12`；同步出具 `GLOBAL_SCAN.md`（复用既有 `catalog-adapter` 与 `sv-glb-stage`，严禁新建第二套平行驱动）。
- **提报终态核验必过 10 道硬闸**：
  1. **Gate A（`T01`）**：`python3 scripts/model_gate.py check main HEAD` 对 Bundle 生态及商品池全量 **`40` 个 `.glb`**（`1` 母根 + `3` 托盘 LOD + `6` 动态基底 + `30` Hero 子件）及 `l5_budget_bytes` 返回 `OK: model-gate passed (EXIT=0)`。
  2. **Gate B（`T03 + T06`）**：官方 Khronos `glTF-Validator` 对本次 `12` 个新增/重塑 `.glb`（及全池 `40` 个 `.glb`）返回 **`0 Errors / 0 Warnings / 0 Hints`**；水密二流形审计 `nonManifoldHalfEdges === 0`、`boundaryHalfEdges === 0`。
  3. **包络与闭盖零穿模审计（`T06`）**：5 套正装基底 + 6 款重塑 Hero 外包络全部 `<= 76.0 × 82.0 × 26.5 mm`（且 6 款重塑 Hero 全部 `>= 160 tris`，彻底消除 `44 tris` 伪方盒），`SV_MPROTO_BASE_tasting_sachet.glb` `<= 44.0 × 50.0 × 11.0 mm`，全员 `bbox.min.y === 0.0000 m`，`0°` 闭盖 `144` 帧环绕 `0` 穿盖/`0` 穿底。
  4. **Gate C 双引擎与超时降级（`T02 + T04`）**：真实 `three.js GLTFLoader` + React 18 `@react-three/fiber / drei useGLTF` 加载全绿；`404 / 503 / 损坏 / >3000ms` 超时 100% 静默回退 `Cold P2` / `T1-A` 海报。
  5. **白底图腰封防畸变盲插实测（`T04`）**：向 `pouch / tin_jar / tasting_sachet` 注入纯白底正方形测试图与 `404` 坏图，验证居中腰封不遮挡封口折角/金属压盖环，坏图自动回退暖纸压印品名铭牌。
  6. **7 张 `Cold P2` 俯视静帧卡审计（`T08`）**：`320×320` RGBA WebP 实测 `borderAlphaMax === 0`、近白晕边 `0.0%`、`pureBlackPct === 0.00%`、$\Delta E_{2000} \le 2.0$。
  7. **`/en-ca/` 首月精确 16 款非食饮断言（`T04`）**：实机访问 `/en-ca/pages/bundles` 断言 `CatalogFeedAdapter` 精确返回 `16` 款非食饮 SKU，`P5-02R` 与 `P5-06` 均不在返回列表中，且第 6 格不加载食饮试吃包。
  8. **禁词与残留词清零扫描（`T09`）**：全仓 `web/` 与种子表扫描旧版挤压蜂蜜残留词（FDA 36-04 清退项）命中数 `=== 0`（统一核准为 `low-GI coconut sugar`）、模糊卖方词与禁词命中数 `=== 0`、裸 `{{` 暴露数 `=== 0`。
  9. **双视口性能与无障碍（`T04 + T05`）**：Desktop `1440×900` 与 Mobile `375×812` 实测 `scrollWidth === 375px`、`CLS <= 0.01`、Tap-to-Snap `INP <= 200ms`、碰触投影 `>= 44×44px`、`Z1` 按钮零动效。
  10. **仓内全闸门与三端洁净交付（`T01 + T12`）**：`STRICT_HEX=1 bash scripts/check_gates.sh`、`links_check.py`、`paths_check.py`、`tools_check.py` 全绿；清净全部 `_trial/` 临时件后签发含 `TREE_PATH: sv-models/商品模型/mproto-wave1/X/X/L5@v01/正式交付/` 的 `FINAL.md` 并过 `delivery_final.py check`。

---

## 7. 绝对禁止项（红线锁死）

1. **Checkout 与受保护源数据禁区（`10 §3` & `00 §5-3/4`）**：严禁以任何形式修改 Shopline `checkout*` 源码、功能或布局展示；严禁触碰 `protected-data.json`、生产 D1 数据库或未经批准的 `workers/` 源码。
2. **品牌词与主标保护（`RES-02` & `00 §5-5`）**：严格对照 `design/BRAND_TERMS.json`，所有 `SpaceVanta`、`Space Vanta`、`Bundle`、`MTO`、`Scene` 必须包裹 `translate="no" class="notranslate"`；严禁重绘或拉伸变形官方 Logo。
3. **代码与网络纯净红线（`03 C8` & `12 §3`）**：严禁运行时引入任何外部 CDN；严禁生产出现 `r2.dev`；严禁使用 `innerHTML` 拼接动态模板；严禁硬编码任何价格、运费或折扣金额；严禁出现任何裸色值、倒计时、虚假稀缺或 LLM 实时调用。

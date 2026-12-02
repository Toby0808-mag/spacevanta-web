# Bundle 生态业务模型独立施工指令（序列 B · L5@v02 修订执行版 PATCH-v02.1）

- **签发日期**：2026-12-02
- **关联立项单**：`requests/PROJECT/bundle-B-L5v02-v01.request.md`（包干上限 `2.60%` / `<= 18` 步）
- **唯一施工基准**：`L5_bundle_B_v02_手册.md` 叠加本独立补充指令；最终正式产物统一归口 `sv-models/生态业务模型/bundle/B/V1/L5@v02/正式交付/`。

---

## 一、 动态商品池与「Hero 3D + Auto Minimal M-Proto」双轨施工规范

### 1.1 专开 `CatalogFeedAdapter` 货源隔离区（`L-B DEFERRED` 契约先行）
1. 在全局驱动层独立建立 `web/public/sv-driver/catalog-adapter/`（含 `CatalogFeedAdapter.js`、`catalog-bundle-seed.v1.json`、`schema.v1.json`），在 `links/LINKS.md` 将 `catalog` 登记为 `DEFERRED` 并附 `deferred/catalog-feed/PROPOSAL.md`。
2. `workers/bundle` 保持只读 `LINKED` 纯机制定位（仅校验 6 槽合法性、`crossPoolLimit <= 2`、计算 `5% / 8% / 10% Routine Saving` 与判定 `MixedMtoHintF2` / `$0 Privilege` 资格，不在后端新增写死商品池）。
3. 适配器内置三项自适应门控：
   - **市场门控**：`/en-ca/` 路由首月自动过滤食饮池（Pool 1–3），仅输出 `Pool 4 + Pool 5` 器物与轻定制；
   - **季节热敏门控**：5–9 月高温季自动将 `P3-03` 黑巧映射切换为 `P3-06` 低温慢烘腰果（含对应 `T1-A` 冷态海报）；
   - **空 Handle 安全预览态**：当预览沙盒尚未上传对应 Shopline `product` handle 时，正常渲染 3D 槽位、营养规格与覆标抽屉，仅置灰结账映射按钮，严禁出现 404 或崩页。

### 1.2 双轨 3D 子件挂载引擎（严守协议 `12 §1` 自包含 `.glb` 铁律）
每条来自 `CatalogFeedAdapter` 的商品数据支持渲染分级字段 `renderTier: "hero_3d" | "auto_mproto"`（缺省默认 `"auto_mproto"`）、`glbKey`、`formFactor` 与 `textureThumbUrl`：

| 轨道层级 | 覆盖范围 | 资产与运行时实现硬标准 |
| :--- | :--- | :--- |
| **Tier-1 · 主推精雕轨 (`hero_3d`)** | 既有 24 款已验 `M-Proto` + 本轮新增精雕 **6 款合规汰换/引流主推款**（`P1-05R` 纯谷物无因拿铁、`P2-04R` 纯素菌菇咸燕麦、`P2-08R` 低 GI 椰糖、`P3-09R` 奇亚籽海盐纯素薄脆、`P5-02R` 纯可可脂无乳黑巧木盒、`P5-03R` USB-C 直插无锂电暖光白噪音灯） | 延续 `1=A` 原袋准现货物理形态；单件无光环 `LOD2 <= 12k tris`、贴底 `bbox.min.y === 0.0000m`、自包含二进制 `.glb`，配同源无白边 RGBA WebP `Cold P2` 俯视卡（`borderAlphaMax = 0`）；全量补齐 `MODEL_MANIFEST.json` 的 `models_base: "https://assets.spacevanta.com/"` 与 `in_repo: true`。 |
| **Tier-2 · 动态自动生成轨 (`auto_mproto`)** | 共享池其余常规款及未来后台/Worker 随时新增的任意商品（无需再逐款手工建模发版） | **严禁用裸 `THREE.BoxGeometry` 硬编码充当交付主体**；必须在 `sv-model/assets/bundle/B/mproto-base/` 下正式交付并登记 **5 个标准参数化基底 `.glb`**：<br>① `SV_MPROTO_BASE_pouch.glb`（自立软袋）<br>② `SV_MPROTO_BASE_stick_box.glb`（条装立盒）<br>③ `SV_MPROTO_BASE_tin_jar.glb`（圆罐/瓶器）<br>④ `SV_MPROTO_BASE_craft_box.glb`（器物牛皮方盒）<br>⑤ `SV_MPROTO_BASE_flat_case.glb`（扁平礼盒）<br>**硬指标**：单文件 `<= 8 KB`、`<= 120 tris`、水密二流形、`bbox.min.y === 0.0000m`、外包络 `<= 76.0 × 82.0 × 26.5 mm`（在 `80×86×28.5mm` 净空槽内 360° 零穿模），顶面预留独立 UV 牌面材质槽 `MAT_AUTO_LABEL`。运行时由 `sv-glb-stage` 克隆对应基底 `.glb`，将 `textureThumbUrl` 以 `sRGB + Roughness 0.85` 暖纸哑光质感异步贴入牌面（4000–4200K 零蓝光污染；贴图超时或跨域失败时回退暖纸浅压印品名缩写铭牌，零黑块/白屏）。 |

---

## 二、 空间舞台、移动端触感、封箱动效与材质精修施工要点

1. **序列 B `L5@v01` 遗留四闸必结**：正式落位 `732 B` 显式三锚点 `Bundle_MOTHER.glb`（SHA-256 `d891b578c0bb...`）；清零生产脚本 `innerHTML` 与写死金额；在 `CFOPS` 缓存规则验通 `CF-Cache-Status: HIT` 前保持 R2 新旧双键兼容与 `3000ms` 硬超时退 `T1-A` 海报。
2. **独立空间去 2D 化（Spatial Atelier Desk）**：协同 `sv-theme/bundle-workspace` 废除左右 50/50 死板网格；`Child_Tray_B.glb`（`LOD0` 1,100 tris，禁建重型全景 3D 房间）居中悬浮于 `#FBF7F0` 暖纸台面（配 4000K 柔光斑与 `80×86mm` 档案刻度线），环绕半透明暖纸标本抽屉轨 + 4 枚忌口快筛胶囊（点击即时高亮 3D 冲突槽并给同池平替）；点槽触发 `4°` 呼吸微推近（`CLS = 0`）；承接 `/routines/*` 草稿总线 `sv_routine_draft_v1` 时执行 `240ms` `12° → 72°` 开盒迎宾并轻聚焦第 6 增益槽（`T3-A / T3-B`）。
3. **移动端 `<768px` 单拇指磁吸触感**：锁定「上 38% 粘性微俯托盘（`T2-B` 烘焙接触底影，`shadowMap=false`）+ 下 62% 半屏磁吸抽屉」，主交互改为「点槽锁焦 → 点品 `280ms` 瞬吸入槽（`1.4mm` 微回弹，`y >= 0`）」+ 槽底 `180ms` 鼠尾草暖绿/蓝缝微脉冲 + `navigator.vibrate?.(8)` 轻震动反馈；双端碰撞投影 `>= 44×44px`、`INP <= 200ms`、375px `scrollWidth === 375px`。
4. **全局 `Add This Bundle` 480ms 封箱演礼与 `SFX-3` 外置**：
   - **成交零阻塞**：点击瞬间 `0ms` 异步发加购请求并锁 3 次连点幂等，`Z1` 按钮与金额数字 **100% 零动效、零滚动**；
   - **托盘演礼**：`0–120ms` 子件微沉 `1.0mm` 落锁 → `120–340ms` 盒盖临界阻尼（$\zeta=1.0, \omega=8.5$）`72°→0°` 闭合 → `340–480ms` 沿 45° 斜接缝单次扫过接缝封箱光（`SVFX_seam_seal`），`prefers-reduced-motion` / `?sv_motion=off` 下 `0ms` 直切终态；
   - **物理分离与 C2 开关**：光扫、暖棚 IBL rig、入场 `C1`、悬停 `C2` 及热点文案全部外置入 `web/public/sv-driver/fx/model/profiles/bundle-tray-b.json`（绑定 `model_sha256`）并登记 `fx/REGISTRY.json`；同步按 `code_checklist.py pull` 补齐 `sv_fx_enabled / opening / component / model / page / pdp_tier` 六项主题开关。
5. **`SV Crest` 折纸与材质精修（零裸 Hex）**：严守 12 槽共享 PBR、$\alpha = 15\%–16\%$、$W/C \ge 2.51$、`metalRampGuard`（`#DBD9DA` 居末 `18%` 且距 `#E5FFFF` `> 2px`）；`HS_SV_CREST` 仅在 S-V 断裂窄缝透内敛蓝光；内腔暖纸叠棉纸纤维法线与 `01–06` 浅压印；联动 `T4-A/B` 覆标抽屉与 `G-0` 只读质检条（`llmCallsCount === 0`）。

---

## 三、 `VERIFY_bundle_B_v02.md` 终审必交实测证据
1. 全量 `.glb`（母根 + `Child_Tray_B` 三档 LOD + 30 款 `Hero 3D` + 5 款 `Auto 基底` = 共 39 个 `.glb`）通过 `model_gate.py`、`glTF-Validator`（`0 Errors / 0 Warnings`）及双引擎加载记录。
2. **动态新 SKU 盲插实测**：向 `CatalogFeedAdapter` 注入至少 2 款无专属 `.glb` 的模拟新商品（仅提供 `formFactor` 与商品图），实证自动生成 `Auto M-Proto` 入槽、0ms 替换、480ms 封箱及抽屉联动全绿（`0 Error`, `CLS = 0`）。
3. `4` 类网络/加载异常 + `5` 类 `SFX-3` 故障注入 100% 静默回退 `r1` / `T1-A` 海报实测，及 `delivery/<分支>/TOOLS.md`、`STRICT_HEX=1 scripts/check_gates.sh` 全绿输出。
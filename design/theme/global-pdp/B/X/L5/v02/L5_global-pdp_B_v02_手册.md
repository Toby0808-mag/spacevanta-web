# L5 正式施工对齐手册：global-pdp（B 代 · v02 · 不可变）

- **唯一路线标识**：`sv-theme/global-pdp/B/X/L5@v02/正式交付/L5_global-pdp_B_v02_手册.md`
- **对象与精度档（17 §1–§2）**：`KIND: W` · 交付 `r1`（SSR 全量规格与 SEO 结构化数据）+ `r2`（`OV-1A` 核验抽屉过渡，默认 `sv_fx_pdp_tier = "off"`、`Hot 3D = 0`）
- **变体策略（01 §3 & 06 §3-7）**：正式交付前默认跑 1 轮受控 `V1` 变体
- **并行施工通道**：`Track 3`（可与全局底座、Cart、Collection 同步并行开工）
- **前置封存声明**：`sv-theme/global-pdp/X/X/L5@v01` 永久保留不可修改。

---

## 一、 强制施工范围与「SKU 严格私有隔离」铁律

1. **低档高信任视觉标尺（D-02 / D-03 / D-04）**
   - 金属面积 **$\alpha \le 8\%$**，接缝强度 $\beta = 0.22$，视口光晕 $\le 0.8\%$，暖冷比 **$W/C \ge 5.05$**。
   - 左侧图集锁定 `aspect-ratio: 4 / 5`（`CLS = 0`），首屏主图强制 `fetchpriority="high"` 且严禁 `loading="lazy"`，食物实拍保护 4000–4200K 暖色温零蓝光污染。
   - 继承非自产归属铁律：`Maker: {{ product.vendor }} · Selected by Space Vanta`，并在唯一 `<h1>` 正上方挂载全局组件 **`SV-TagCard`（详版 `28px`：一眼识别 `Regular` / `MTO · +48h` / `Air DDP`）**。

2. **质检证书与合规覆标「Per-SKU 严格私有绑定 · 有传才显」架构（重点红线）**
   - **严禁全局共用**：主题 Section Schema **严禁**设置全局共享的默认证书 PDF 或检测单号字段（防止无证书商品误挂他品证书引发合规事故）。
   - **100% 读取当前 `Product` 私有 Metafields 并独立门控**：
     - `product.metafields.sv_qa.cert_id` + `cert_summary` + `cert_pdf_url`：**仅当当前单品自身 `cert_id` 或 `cert_pdf_url` 非空时**，首屏渲染鼠尾草暖绿胶囊 `[ ✓ Verified Report · {{ cert_id }} ▸ ]` 及下方详情区的私有实验室卡片；**若该 SKU 未上传证书，相关按钮与卡片必须 100% `hidden`（静默收拢，`CLS = 0`）**。
     - `product.metafields.sv_qa.oversticker_img` + `oversticker_note`：**仅当当前单品自身覆标字段非空时**，首屏渲染 `[ View Original Pack + EN Over-Sticker ▸ ]`（点击呼出 `OV-1A` 双态透视抽屉，并在下方详情区常驻展示「原厂内袋 vs 东莞仓英文/加站英法双语覆标」静态双栏对照）；非食饮无覆标单品自动隐藏该项。

3. **Pool 5 仓内 `48h` 轻定制输入槽 + `Edge DDP Passport`（`Refund-First` 直赔口径）**
   - **条件式轻定制框**：仅当单品命中 `sv_fulfillment.mode == "mto_express"`（或 Tag `sv_pool:pool-5`）时，展开字符限长刻字输入框（写入 Line Item Property `Laser Engraving`），提示 `+48h Dongguan Studio Laser Engraving · Consolidated in One DDP Parcel`；常规品隐藏。
   - **`Edge DDP Passport`（主加购钮正上方 · L-A 只读连 `shipping-intelligence`）**：
     - 动态行：展示当前市场免税/包税承诺与预计海空运时效窗口（Worker 超时或缺字段整行 `hidden`）；
     - 售后刚性承诺行（锁定 `Refund-First` 口径）：**`✓ Refund-First Resolution: Verified quality or transit damage is refunded directly — no costly international return shipping required.`**
   - **30 秒冲调/尺寸微卡 + 底部反向导流套组带**：读取单品私有 `sv_spec.prep_or_footprint`；页底展示 `Save 5%–10% in a Consolidated Routine Box` 导流卡（支持带 SKU 跳 `/bundles`）。

4. **空 Handle 预览沙盒容错（适配当前未上传正式 Product Handle 阶段）**
   - 当预览环境处于无真实商品数据或主题编辑器演示态时，仅在显式 `preview_mock_mode` 下提供 3 态单品局部校验样板（有私有证书食饮 `P3-01` / 48h 刻字器物 `P5-05` / 无证书常规竹木架 `P4-06`），一旦正式上传真实 `product` handle 立即 100% 切回真实单品私有 Metafield 驱动。
   - `<head>` 直出纯净 `BreadcrumbList` 与 `Product` JSON-LD（`brand` 填 `product.vendor`，`offers.seller` 填广东空间跨境运营主体；**无真实评论期严禁输出 `aggregateRating`**）。

---

## 二、 连接登记与禁止项红线

- **L-A `LINKED`**：`shipping-intelligence`（通关条时效与包税说明只读）。
- **授权工具**：`T01, T04, T05, T09, T10, T12`；**禁止项**：严禁跨商品共用质检证书、严禁承诺免费无理由跨国退货（锁定质量问题 `Refund-First` 免退直赔）、严禁出现 `Space Express`、严禁触碰 `Checkout`、严禁裸 Hex 与小字蓝链。
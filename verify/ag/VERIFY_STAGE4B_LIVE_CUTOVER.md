# Stage 4-B 前端实网切流验收报告（VERIFY_STAGE4B_LIVE_CUTOVER）

- 执行分支：`ag/theme-v2-bedrock-deep`（基于已核验 Stage 4-A + Wave FX-2 打包提交 `7a4b32ad4dcc22323aaead815a8b3e4db06fe88f` / 代码冻结基线 `b37dff1304d096610526955af67ed61f2df63ffc`）
- 统一地基锚点：`7b25f17`
- 机读遥测附件：[stage4b_cutover_report.json](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/stage4b_cutover_report.json)
- 安全复核送审单：[REQ_CODEX_STAGE4B_SECURITY_R1.md](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/REQ_CODEX_STAGE4B_SECURITY_R1.md)

---

## 一、Step 0 前置核验与 Remote 实网字段实测结论

1. **增量包基线复核（S4B-FIX-01）**：
   - 核验 `delivery/ag-theme-v2-bedrock-deep/packages/Stage4A_WaveFX2_Bedrock_WebIncrement_b37dff1.zip` 内 `INCREMENT_MANIFEST.md`：`BASE: 7b25f17`、`HEAD: b37dff1304d096610526955af67ed61f2df63ffc`、`新增 4 / 替换 29 / 删除 0`（删除清单为空）。
2. **`web/theme.config.json` 与 `links/LINKS.md` 收口（S4B-FIX-03 / S4B-FIX-06）**：
   - `sv_allowed_worker_origins` 彻底移除 `space-vanta-*.huzetao.workers.dev` 与 `*.spacevanta.com` 通配符，改为 9 个显式允许 Origin（含 `<storefront-root-origin>`、`<storefront-www-origin>`、`https://api.spacevanta.com`、`https://assets.spacevanta.com` 及 5 个显式 Workers 域名）。
   - `sv_endpoint_bundle` 与 `sv_endpoint_shipping` 接入实网；`sv_endpoint_market`、`sv_endpoint_festival`、`sv_endpoint_mto`、`sv_endpoint_mto_status`、`sv_endpoint_promotion`、`sv_endpoint_catalog`、`sv_endpoint_mto_model` 均保持空值隔离占位。
   - `links/LINKS.md` 同步登记 `bundle`（`bundle-r004`）与 `shipping-intelligence`（`001H-R47.1-AIR-ONLY-GUIDANCE-PRIORITY`），`catalog` 与 `mto-model` 保持 `DEFERRED`；无任何 `r2.dev` 链接。
3. **`001H-R47.1` Remote Area 实网响应结构实测**：
   - 偏远判定键：`data.area.state === "REMOTE"`，`notices.remoteArea.{message, feeLookupRequired, feeLookupRequiredServices, feeIncludedServices, country, remoteZone}`；
   - 分组附加费核算键：`groups.<key>.services[i].{finalRateMinor, normalRateMinor, free}`：
     * 例 1（`/en-ca/` `Y1A 1A1` Combined Sea 4 件满足免运门槛）：`free === true`、`normalRateMinor: 0`、`finalRateMinor: 5000` -> `Base DDP Shipping = Free`，`Remote Area Surcharge = C$50.00`；
     * 例 2（`/en-gb/` `IV1 1AA` Air DDP 6 件满足免运门槛）：`free === true`、`normalRateMinor: 0`、`finalRateMinor: 198` -> `Base DDP Shipping = Free`，`Remote Area Surcharge = £1.98`；
     * 例 3（未免运偏远单）：`free === false` 时 `baseMinor = normalRateMinor`、`remoteSurchargeMinor = max(0, finalRateMinor - normalRateMinor)`。

---

## 二、Bundle 实网切流三站验真（S4B-FIX-02 / S4B-FIX-04）

| 验证项 | `/en-us/` (`us/USD`) | `/en-gb/` (`gb/GBP`) | `/en-ca/` (`ca/CAD`) | 结果 |
|---|---:|---:|---:|---|
| 活跃选品总数（`GET /bundle/pool`） | `39` 款 | `39` 款 | `14` 款（仅 Pool 4 & 5） | PASS |
| Cocoa Moment 混入数 | `0` | `0` | `0` | PASS |
| 全站 `HK$` / `HKD` 泄漏 | `0` | `0` | `0` | PASS |
| Pool 1–3 / 食品忌口胶囊门控 | 开放（4 枚忌口） | 开放（4 枚忌口） | 禁用 Pool 1–3 + **0 枚饮食胶囊** | PASS |
| `SVModelDataPort` 供给源 | `live_bundle_worker` | `live_bundle_worker` | `live_bundle_worker` | PASS |
| 3 件跨站重定价校验（`5% Routine Saving`） | `$135.85` | **`£108.68`**（非 `$135.85`） | 按 CA 实网池实时重计 + 剔除食品 SKU | PASS |

- **实时折扣档位（`GET /bundle/offer`）**：US 实网实测 3 件 = `5%`（`SV-ROUTINE-5`，折后 `$135.85`）、4 件 = `8%`（`SV-ROUTINE-8`）、6 件 = `10%`（`SV-ROUTINE-10`）；切入 `/en-gb/` 后 `quoteStrip` 与底部 `Z1` HUD 同步重算为真实英镑折后价 `£108.68`（`Savings: £5.72`），Cart 4B 盒 4 件 `CA Y1A 1A1` 实测 `Bundle Savings: -C$40.85`。
- **`air_mto` 双重属性强制锁空运（`GET /ship/classes`）**：实网 `air` ∩ `mto` 交集 SKU（`16075695105851478577721170`、`16077872915372480988191170`）经 `enrichSlotWithLiveMeta` 统一锁定为 `effective_shipping_class: "air_mto"`、`requiredMethod: "air"`、`fulfillment_type: "air_only"`、`freight_discount_eligible: false`；Dual-Discount 实测 `productEligibleCount: 2`（计入盒件数折扣）、`freightEligibleCount: 1`（不计入海运集运免运件数）。
- **Bundle 占位舞台与 39 款商品缩略图（`S4B-V02` / `S4B-V03`）**：固定桌面舞台 `460px` 居中呈现 4000K 器具实拍占位与实时状态卡（`.sv-bundle-stage-overlay`）；`resolveItemImage` 对 39 款实网商品 100% 命中有效图源（`all39ImagesAudit: { totalItems: 39, missingImageCount: 0 }`），Cart 4B 盒内与独立履约区 0 破图（`brokenImagesCount: 0`）。
- **`sv-spatial-studio-shell.html` 占位文案清理**：L189 替换为 `"Curated daily essentials and tabletop tools synced by market."`。

---

## 三、`POST /quote` 4+1 模式、邮编四态门控与 Remote 独立附加费（S4B-FIX-05 / S4B-FIX-07）

1. **`POST /quote` 4+1 运输模式实网回执**（US 常规 + MTO + Air Only 组合）：
   - **Mode 1（分箱独立海空 `combineNonAir:false, mergeAllByAir:false`）**：分别返回 `groups.regular`、`groups.onDemand`、`groups.airOnly` 实时运费与 ETA；
   - **Mode 2（非空运合箱一致 `combineNonAir:true, reg=sea, mto=sea`）**：读取 `groups.combinedNonAir`（`free: true` + `airOnly` 独立空运 `$26.04`）；
   - **Mode 3（非空运合箱冲突 `combineNonAir:true, reg=air, mto=sea`）**：精准捕获 `areaReason: "combined_non_air_methods_must_match"`，`[data-sv-shipping-dynamic="combine-conflict"]` 温和显示统一海运/空运快捷对齐按钮，**零报错、零误锁 Checkout**；
   - **Mode 4（显式全空运合箱 `mergeAllByAir:true`）**：读取 `groups.combinedAir`（`4284` 分 = `$42.84`）；
   - **Mode 5（圣诞季节海运停航自适应）**：单品 `16077903942110866329511170` 在 `US 10001` 默认 `sea` 触发季节窗口仅开放 `air` 时，未强选模式下自动切换 Air DDP 并重算报价，在 `method-notice` 显示温和提示。
2. **邮编四态隔离状态机与 `reqSeq` 竞态验证**：
   - **`unverified`（默认基准 / 3000ms 超时演练）**：3000ms 硬超时注入实测 `elapsedMs: 3006ms`，Bundle 静默回退至 `c03_metadata_fallback`（36 款），Offer 静默回退至 `8%`，Shipping 超时（`shippingOk: false`、`shippingReason: "TIMEOUT_3000MS"`）保持 Fail-Open 不锁单（`checkoutLocked: false`）；
   - **`standard`（US `10001`）**：`Standard DDP Verified`，隐藏 `Remote Area Surcharge` 行，Checkout 正常放行，`markerCheckboxesCount: 4` 全量露出；
   - **`remote`（CA `Y1A 1A1` 达免运门槛 & GB `IV1 1AA` 空运免运门槛）**：`Y1A 1A1` 实测 `Bundle Savings: -C$40.85`、`Base DDP Shipping: Free`、`Remote Area Surcharge: C$50.00` 独立成行并展示说明文字、`Estimated Total: C$519.75`，Checkout 正常放行；`IV1 1AA` 实测 `baseShippingMinor: 0`、`remoteSurchargeMinor: 198`；
   - **`restricted`（US `99501` 与 `00901`）**：
     * 原地将 `Proceed to Secure Checkout` 置为 `aria-disabled="true"` + `data-sv-checkout-locked="restricted"`，强点触发 `noNavigationOnLockedClick: true`（零跳 404）；
     * 同会话 `sessionStorage` 同步锁定跨页 `dialog[data-sv-cart-drawer]` 底栏 CTA（实测 `ariaDisabled: "true"`、`lockedAttr: "restricted"`、`clickPrevented: true`）；
     * 输入框修改回 `10001` 时，`reqSeq` 瞬间解除锁死回到 `unverified` 并防抖恢复 `standard` 放行。

---

## 四、全局 `SVCustomerHelp` 帮助抽屉与全局红线遥测（S4B-FIX-08）

1. **Restricted 带参直达与四大主题（`S4B-V01` 收口）**：点击 Cart 受限横幅按钮自动打开主题 1，预填市场 `US (USD · /en-us/)`、邮编 `99501` 与盒内/单品清单，1-Click Copy 触发 `"Inquiry details copied"`；抽屉底部 `WhatsApp` 链接显式锁为深墨色 `rgb(37, 35, 33)`（`whatsappMatchesInk: true`，彻底消除蓝字），长邮箱 `.sv-support-email` 在 375px 移动端安全换行（`emailRight: 304 < viewportWidth: 375`），打开抽屉及进入 3D 升维 `STATE_2_ASCENDED` 时右下浮窗强制隐身（`fabHiddenWhileOpen: true`、`ascensionRetreatCheck: { tested: true, layerState: "STATE_2_ASCENDED", fabHiddenInState2: true, fabRetreatedAttr: "true", fabRestoredAfterExit: true }`），披露唯一运营主体广东空间跨境（USCC: `91441900MAD1567G0A`）。
2. **红线与双端实机指标**：
   - Desktop/Mobile 8 张实机 PNG 全量像素审计：`total_pure_white_pixels_all_8_pngs === 0`（0 px `#FFFFFF`）；
   - Mobile 375px `overflowX === 0`；首页 Mobile 浮动胶囊与 Z1 按钮物理间距 `minGapFromZ1Px: 18`（`>= 16px`）；
   - `/checkout*`（LOCK-Z0）：`SVEcoStore / SVTemplateRuntime / SVCustomerHelp` 全部 `undefined`，帮助 DOM 数量 `0`；
   - `policy-lite` 页：`hasFloatingFab: false`（零浮窗零动效），展示唯一主体 USCC；
   - Brand Terms 9 个受保护词 `totalBrandOccurrences: 43`、`unwrappedCount: 0`；
   - SEO 4 态（`r3 / r2 / r1 / jsDisabled`）去除 `[data-sv-shipping-dynamic]` 后文本 SHA-256 100% 一致：`seo_4state_drift_pct: 0`；
   - 运行时：`consoleErrors: 0`、`pageErrors: 0`、`llmCallsCount: 0`、`maxContexts: 1`、`forbiddenEndpointCallsCount: 0`（`92` 实网请求仅发往 `space-vanta-bundle` `66` 次与 `space-vanta-shipping-intelligence` `26` 次）。

---

## 五、8 张双端实机验收截图索引（零套娃直传）

1. [01_s4b_bundle_live_pool_us_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/screenshots/stage4b/01_s4b_bundle_live_pool_us_desktop_1440x900.png)
2. [02_s4b_bundle_live_ca_nonfood_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/screenshots/stage4b/02_s4b_bundle_live_ca_nonfood_desktop_1440x900.png)
3. [03_s4b_cart_postcode_standard_and_4modes_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/screenshots/stage4b/03_s4b_cart_postcode_standard_and_4modes_desktop_1440x900.png)
4. [04_s4b_cart_postcode_remote_surcharge_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/screenshots/stage4b/04_s4b_cart_postcode_remote_surcharge_desktop_1440x900.png)
5. [05_s4b_cart_postcode_restricted_locked_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/screenshots/stage4b/05_s4b_cart_postcode_restricted_locked_desktop_1440x900.png)
6. [06_s4b_global_customer_help_prefilled_desktop_1440x900.png](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/screenshots/stage4b/06_s4b_global_customer_help_prefilled_desktop_1440x900.png)
7. [07_s4b_cart_restricted_and_help_mobile_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/screenshots/stage4b/07_s4b_cart_restricted_and_help_mobile_375x812.png)
8. [08_s4b_home_global_help_entry_mobile_375x812.png](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1/verify/ag/screenshots/stage4b/08_s4b_home_global_help_entry_mobile_375x812.png)

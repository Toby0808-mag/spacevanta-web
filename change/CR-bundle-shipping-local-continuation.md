# CR：Bundle → Shipping 本地续接

日期：2026-12-07  
执行方式：本地推进；禁止生产部署、远端 D1 / Shopline / R2 写入及密钥读取。  
来源：云端文字进度 `delivery/cx-theme-v2-backend/Stage3-final/PROGRESS_BUNDLE_SHIPPING_STATUS.md`（`cx/theme-v2-backend`，更新于 2026-12-06）。

## 用户补充的范围与授权（2026-12-07）

- 用户已审阅并确认上述云端进度记录准确。
- 用户澄清：“库”默认指 GitHub 仓库；只有用户明确说 D1 或 R2 时，才表示 Cloudflare 的 D1/R2 资源。此前 CR 中“补录进库”统一按 GitHub 仓库记录理解，不发起任何 Cloudflare 写操作。
- 用户口头批准规则：**后续如用户明确口头批准 Cloudflare 变更，可对 Cloudflare 资源实施获批范围内的 Worker 源码、D1、R2 等变更；完成后必须逐项列明实际变动明细。**该授权不自动触发任何生产操作，仍须逐项取得明确批准。
- 本轮当前执行边界：允许只读核查生产 Worker 源码、部署、绑定和 Cron，并对已部署公开只读 API 做真实冒烟；允许从 GitHub 当前分支开隔离审计分支并在本 CR 原路径记录。严禁改 Cloudflare Worker 源码/配置、生产 D1/R2、Shopline 或部署；任何替换源码、D1/R2 或其他线上变更均须用户另行明确批准。
- 如未来用户批准并执行 Cloudflare 变更，事后记录至少列出资源/Worker 名称、环境、路径或表/对象范围、执行动作、变更前后值或行为（不含密钥/真实个人数据）、验证证据、失败处理与回滚状态；不得把“口头批准可执行”扩大解释为未点名资源的批量变更授权。

## 当前仓库与云端进度核对

- 当前本地分支：`codex/catalog-bundle`，HEAD `1f723eb`（`Add catalog and bundle API routes`）；唯一工作树在仓库根目录。
- 本地没有 `cx/theme-v2-backend` 分支/工作树。GitHub 连接器确认远端分支存在，但该分支 `workers/catalog/src/index.js` 不存在；其 `workers/bundle/src/index.js` 仍是 `BUNDLE-WORKER-010K` 主体。
- 远端 PR #70、#90、#94 均为 open，包含不同阶段的 catalog/bundle 方案与本地 T07 证据；未合入成果不能视为当前本地实现。PR #70 标明尚需用户在 gov 分支批准，并按 catalog → bundle 部署。
- 用户提供的 Stage 3 记录确认生产截图中存在 Bundle 的 `CATALOG`、`PROMOTION`、`SHIPPING` 服务绑定，Shipping 有 `BUNDLE_DB`、`CATALOG_DB` D1 绑定，Catalog 有 D1 `DB`；但这些截图不能证明目标请求链路已执行。
- Stage 3 记录明确端到端链路仍未证明：`Catalog → Bundle → Shipping → 前端回包`。旧前台 `/ship/classes` 的 404 属于旧版本组合，不作为新路径缺陷证据。
- 本地 `data/catalog_products.json` 等 fixture 带有 2026-12-03 同步信息，但不包含进度记录的五个 pool 共 39 商品 / 136 variants roster；不能充当该记录的可复现实验快照。
- 工作区已有用户改动：`wrangler.toml` 修改、未跟踪 `package.json`、`package-lock.json`、`wrangler.toml.bak`。本 CR 不触碰这些文件。

## 本地续接目标

只在本地 T07 沙盒内完成三 Worker 链路验证与必要的后端实现：Catalog 为商品/变体身份及资格属性提供权威数据；Bundle 按箱计算规则并调用 Shipping；Shipping 继续作为运费与时效单一来源，返回可交给前端的 quote。保留原 Worker 行为、受保护 shipping 源数据和兼容路由；不改 `web/`、Checkout、`protected-data.json`，不部署。

## 冻结事实与验收规则

- 五个 Bundle pool 对所有市场相同；市场只影响价格和运费计算。
- Scene 和三条主集合必须与五个 Bundle pool 区分；当前记录确认的 Scene 是 Cocoa Moment。不得因 Scene 成员关系自动认定商品属于 Bundle pool。
- 用户批准的商品折扣档为 5% / 8% / 10%；Shipping 基线中的 3% / 5% / 7% 只能作为待核实 fallback，不得在未证明 D1 覆盖前宣称链路完成。
- 按 Stage 3 记录验证海运权益：普通 bundle 4 件 USD 2、5 件 USD 5、6 件免箱体海运费；混合/MTO 同运 4 件 USD 5、5 件 USD 9、6 件免海运费；选择 air 时 6 件规则为免海运费并减 USD 3。Air-only 商品不计入 sea-benefit 件数，MTO 周期时序保持既有行为。
- 跨 pool 商品须可进入同一箱；折扣件数是箱级还是 pool 级，需实现与测试严格遵循已批准规则。Stage 3 记录将其列为待核验项，目前不能自行假定。
- 最终本地证据使用记录规定的 39/136 脱敏 D1 数据及脱敏 Shipping class 数据；覆盖 3 / 4 / 5 / 6 件和 US / UK / CA，并记录 Bundle 发给 Shipping 的实际请求与返回前端的响应。不能用合成 fixture 结果冒充真实快照验收。

## 已锁定的四项规则与基线校准口径（用户确认）

1. **货运福利双档**：常规海运档按同属性可海运件数计算，4 件减 USD 2、5 件减 USD 5、6 件免该盒基础海运费。混装/MTO 合发档保留 MTO 生产周期，4 件减 USD 5、5 件减 USD 9、6 件免基础海运费。混装/MTO 六件选空运时，从基础空运费抵扣“同盒基础海运费 + USD 3.00”，抵扣最多为该盒基础空运费，结果不低于零；偏远地区附加费与付费线路升级费不参与抵扣。Air-only 商品不计入海运福利件数。
2. **Shipping 基线对齐线上 R47.1**：生产已验真的版本为 `001H-R47.1-AIR-ONLY-GUIDANCE-PRIORITY`；商品折扣 fallback 为 `[5, 8, 10]`，`/product-shipping-guidance` 的 Air Only 优先于 MTO。仓库基线若不同，后续源码施工必须保留并对齐已生效语义，不能以旧基线覆盖线上修复。仅本轮模拟，不触碰生产。
3. **跨池/Scene 与加拿大门控**：跨五池商品与合规 Scene 商品按整盒 3–6 件 box-wide 核算 5% / 8% / 10% 商品折扣；`bundle_eligible` 与 `freight_discount_eligible` 独立。无权威池归属的纯 Scene 商品不误算为 Bundle pool 成员。三主类集合（Breakfast & Drinks `12277113324490119017931170`、Snacks & Treats `12277113334745025330551170`、Home Essentials `12277113348768932413361170`）及 Cocoa Moment Scene `12277636759469311961031170` 与五个 Bundle pool 分开。五池 39/136 roster 全球一致；加拿大首月仅开放 13 款非食饮的门控必须保留在 Catalog/市场展示与校验层。
4. **Bundle → Shipping 与结账同源**：Bundle 经服务绑定调用 Shipping `/quote` 使用的双档货运福利计算核心，后续必须与 Shopline `/carrier-service` 共享同一算价核心，使前台显示和结账计算一致。

## 用户回执中的真实数据概况

- `snapshotAt: 2026-12-06T23:20:00Z`。用户称 `bundle-pools.sanitized.json` 来源于 `space-vanta-bundle-db` 只读 schema/cycles/tiers 实机核验及已落库权威 Roster v2；`shipping-classes.sanitized.json` 来源于 `space-vanta-catalog-db` 的 `catalog_products` 分类字段和 `space-vanta-bundle-db` 的 `ship_classes` 兼容结构。
- 用户回执报告五池共 39 products / 136 variants：P1 10/14、P2 7/9、P3 7/28、P4 8/26、P5 7/59；Cycle 01 active tiers：3→5%、4→8%、6→10%。
- Shipping 分类报告 43 个唯一 productId：Regular 可海运 33 行、MTO 可海运 5 行、Air Only + Regular 4 行、Air Only + MTO 1 行；Cocoa Moment Scene 5 行，其中 1 行与 P5 重叠。
- 用户确认已移除顾客/订单、密钥、邮箱、地址、商品描述、图片 URL、成本和供应商信息；未做生产写入、migration 或部署。
- 附件最初所报 Downloads 路径不存在；用户随后提供 Desktop 路径 `/Users/huzetao/Desktop/bundle-pools.sanitized.json` 与 `/Users/huzetao/Desktop/shipping-classes.sanitized.json`。本轮两份文件均已读取并复制到 `/private/tmp/spacevanta-bundle-shipping-sim/` 隔离目录，未复制到 Git 跟踪目录。
- 文件级验证得到实际快照时间 `2026-12-07T00:00:00Z`（两份文件一致），校验通过：5 pools、39 products、136 variants、1 active cycle、3 tiers、43 条唯一 Shipping class；分类分布与文字回执一致；Scene 5 条（1 与 P5 相交、4 条非池成员）。文件顶层校准字段、双 schema 映射及 Air-only `freightDiscountEligible=false` 均通过校验。敏感字段名扫描未发现顾客/订单、邮箱、地址、密钥、成本、供应商、描述或图片字段。
- 仓库只登记快照时间、汇总计数、校验结论和测试结果，不存入逐商品真实 ID/variant ID。

## 前置阻塞与需补齐输入

1. `requests/BACKEND/README.md` 显示 BACKEND 申请目录为空；本地不存在本事项 request 或 `.approval.md`。这是模拟通过后的源码施工门槛，不阻止当前无源码变更的数据校验与模拟。进入源码改动前，需把本 CR 对应 BACKEND request/用户批准链补齐，或由用户明确确认本轮口头批准同时满足该门槛，并留存批准记录。
2. 当前本地 HEAD 与远端 PR 分支不是同一基线。开始编码前，需将用户指定的云端进度及确认采用的实现基线安全落到本地工作分支；不得从 PR #70/#90/#94 任意拼接代码。
3. Stage 3 记录所述五 pool 的 D1 快照与 Sanitized Shipping class 导出尚未在本地找到。取得前只能做 fixture 级接口/规则设计，不能完成记录要求的 39/136 集成验收。
4. **箱级计数已由用户正式锁定**：跨五池及合规 Scene 商品按整盒 box-wide 计件；商品折扣资格与海运福利资格分离；无权威池归属的纯 Scene 商品不得伪装成池成员。加拿大首月 13 款非食饮门控保留。模拟必须覆盖这些口径。
5. 影响运费的规则上线前需遵守协议完成 US 真实下单验证；生产操作仍由用户执行。本地通过不等于可部署。

## 源码变动前置门（用户明确要求）

**在本地隔离沙盒的冒烟测试（含只读拉取真实数据并在模拟轮运行）全部通过前，冻结所有 Worker 源码。**

1. 先锁定并记录本地基线及文件哈希；对当前本地 Worker 运行只读/无副作用的基线冒烟测试，确认沙盒隔离。
2. 校验用户提供的两个脱敏快照文件：39 商品 / 136 variants 五 pool roster、Cycle 01 active tiers、43 条 Shipping class 与 Cocoa Moment 5 条覆盖。不能将真实数据复制到仓库、CR、日志、送审材料或工具输出；报告只记快照时间、行数/计数及脱敏测试结论。
3. 在**未修改 Worker 源码**的状态下，先用快照运行当前可执行实现的链路模拟：Catalog 资格/身份读取 → Bundle 决策及 Shipping 调用 → Shipping 响应回传。覆盖 US、UK、CA 的 3 / 4 / 5 / 6 件篮子、跨池、含 Cocoa Moment、常规海运档、MTO 混装合发（含六件空运）、Air-only 巧克力混单；记录决策 payload 与 Shipping 返回对比，并核查 fail-closed / 常规报价回退。
4. 形成 `verify/cx/WORKER_SANDBOX_R<n>.md`，逐项记 PASS/FAIL；真实数据轮标记 `MODE: SIM_REAL_DATA`、快照时间和行数，不记录数据内容。任何失败都列 `UNRESOLVED` 与处理建议。
5. **只有上述源码前置冒烟与真实数据模拟轮全部 PASS，且本地 BACKEND 申请获用户批准后，才允许改 Worker 源码。**若冒烟暴露问题，先只补充测试/验证材料与 CR（不得改源码），修复沙盒输入或测试环境后重跑；仍未通过则保持冻结并报告阻塞。
6. 每次源码变动后，再按协议重新运行完整本地沙盒与安全自检；前置冒烟 PASS 不能替代变更后的验证。

## 本轮只读环境预检（2026-12-07）

- 文件预检：两个用户指定 Downloads 路径均不存在；未复制或改写其他数据文件。
- 本地基线预检：当前 Catalog/Bundle 路由为简化 `catalog_items` / `bundle_items` JSON 表读取；Bundle 版本 `BUNDLE-WORKER-010K`。Shipping 仓库源码版本标记为 `001G-R39-FESTIVAL-POOL`；未见用户确认的线上 R47.1 版本标记。根 `wrangler.toml` 只有 `spacevanta-api` 单服务入口与 DB/ASSETS 绑定，没有 Catalog、Bundle、Shipping 三服务本地联调配置。
- 测试入口：`workers/README.md` 说明 worker 基线尚无测试文件；本地未发现三 Worker 联调测试或运行清单。
- 工具预检：只读 `wrangler --version` 输出 CLI `4.170.0`；进程试图写入 sandbox 外 `/Users/huzetao/Library/Preferences/.wrangler/logs/`，被系统以 `EPERM` 拒绝。未执行 `dev`、D1、网络请求或生产访问。
- 结论：当前基线不足以运行目标 Catalog→Bundle→Shipping 冒烟；真实 JSON 附件到达前，不能进入 `SIM_REAL_DATA`。本轮无 Worker 源码、D1 或 R2 变更。

## 本地规则级沙盒结果（2026-12-07）

- 分支：`cx/bundle-shipping-sim`（本地创建，未 push）。
- 输入：仅本轮用户文字锁定的规则常量；使用合成篮子，不读取任何逐商品 roster 或 Cloudflare 资源。
- 命令：内联 Node.js 断言，无文件写入；未运行 Wrangler。
- `TEST|box_discount_tiers_3_4_5_6|PASS`：3/4/5/6 件结果为 5%/8%/8%/10%（按 ≥min 档位）。
- `TEST|ordinary_sea_benefit_4_5_6|PASS`：4 件 USD 2、5 件 USD 5、6 件基础海运免除；3 件无优惠。
- `TEST|mixed_mto_sea_benefit_4_5_6|PASS`：4 件 USD 5、5 件 USD 9、6 件基础海运免除；3 件无优惠。
- `TEST|air_preference_credit_cap|PASS`：`min(baseAir, baseSea + 3)` 的抵扣金额在基础空运费内封顶，结果不为负（3 个合成算例）。
- `TEST|eligibility_axes_and_air_only_exclusion|PASS`：商品折扣资格与货运优惠资格独立计数；Air-only 行可计商品折扣但不计海运优惠（合成篮子）。
- `SANDBOX: PARTIAL`；`MODE: RULE_ONLY_SYNTHETIC`，**不是** `MODE: SIM_REAL_DATA`。
- `UNRESOLVED:三 Worker 本地服务链缺失: 当前根 wrangler 配置没有三服务入口/绑定，当前 catalog/bundle 源码不是目标实现；须取得确认的云端源码基线后配置隔离本地运行。`
- `UNRESOLVED:市场及线路金额集成: 快照未包含 Shipping 线路价目，不能验证 US/UK/CA quote、偏远附加费、付费升级费排除和 Shipping 回包。`
- 本轮未变更 Worker 源码、D1、R2、Shopline 或 Cloudflare 配置；该规则级检查单独使用合成输入，完整快照验证见下节。

## 脱敏真实快照模拟结果（2026-12-07）

- `MODE: SIM_REAL_DATA`；快照时间 `2026-12-07T00:00:00Z`；输入仅存于本地临时隔离目录；不记录商品/variant ID。
- `SANDBOX: PARTIAL`：文件完整性、真实 roster/category 映射与规则场景测试通过；Worker 服务链 E2E 未跑通。
- `TEST|snapshot_schema_privacy_counts|PASS`：5 池、39 商品、136 variants、43 唯一分类、双来源分类映射与 4 张快照表的 PRAGMA 结构信息齐全；敏感字段名扫描 0 命中。
- `TEST|active_cycle_and_discount_tiers|PASS`：单个 active cycle（Cycle 01）及 3→5%、4→8%、6→10%。
- `TEST|market_box_matrix_US_UK_CA|PASS`：US/UK/CA × 3/4/5/6 件，共 12 个实际 roster 组合；折扣档和跨池样本均符合锁定口径。
- `TEST|scene_membership_boundary|PASS`：每市场均验证一个 Scene/P5 权威交集项可保留池身份；纯 Scene 项仍非 pool member，不被错误晋升。
- `TEST|air_only_and_mto_classification|PASS`：每市场均验证 Air-only 不计海运福利件数；MTO 属性与 Air-only 标签并存时保留双属性，Air-only 优先展示语义不抹除 MTO。
- `TEST|mto_six_piece_air_deduction_cap|PASS`：每市场均以 6 个海运资格商品构成混合 MTO 箱，再加入 Air-only 混单行；验证抵扣公式 `min(baseAir, baseSea + USD 3)` 的上限，6 组边界/封顶算例通过。
- `UNRESOLVED:三Worker服务链: 当前本地 Catalog/Bundle 为简化路由，根 wrangler.toml 无三服务绑定且 Bundle 未调用 Shipping；无法证明实际请求与回包。建议取得用户确认的目标 Worker 源码基线后，在不改源码规则下重新配置本地服务 harness。`
- `UNRESOLVED:真实地区运价: 快照不含 Shipping 运价/线路输入，无法验证 US/UK/CA 的具体 quote、远区附加费及付费升级费排除在实际金额中的效果。需提供适合沙盒的脱敏价目输入，或按已确认 R47.1 源码基线执行本地报价计算。`
- `UNRESOLVED:纯Scene商品折扣资格: 快照没有每个 Scene-only 商品的权威 `bundle_eligible` 标记；本轮为 fail-closed 将其排除出 Bundle 折扣件数。需由 Catalog 快照/合同补足资格事实，不能仅依据 Scene 归属推断可折扣。`
- `UNRESOLVED:加拿大13款门控: 当前两份快照未包含加拿大首月非食饮 allowlist；保留为未验证项。`
- `UNRESOLVED:Carrier Service同源核心: 当前本地源码基线未达到用户确认的 R47.1，且缺三 Worker 目标源码；无法完成 `/quote` 与 `/carrier-service` 共享实算核心的一致性验证。`
- 本轮无 Worker 源码、D1、R2、Shopline 或 Cloudflare 配置变更。该结果仅代表真实快照数据和校准逻辑的本地模拟，不是三 Worker 集成 E2E PASS。

## Cloudflare 生产部署只读核查与真实 API 冒烟（2026-12-07）\n\n- 通过 Cloudflare API 只读读取了部署脚本、当前 settings/bindings、Cron schedules、近期 deployment metadata；未读取 secret 值。Cloudflare connector 无 D1 metadata/read scope，直接 D1 查询被 401 拒绝，因此未读生产表或数据。\n- `space-vanta-catalog` 当前部署有 `scheduled` 与 `fetch` handler；绑定 `DB → space-vanta-catalog-db`。Cron 为 `0 4 * * *` 与 `*/15 * * * *`。生产 `/health` 与 `/catalog/bundle-pool` 请求成功。\n- `space-vanta-bundle` 当前 Worker 变量标记 `bundle-r004` / schema `0003`；有 `scheduled` 与 `fetch` handler；服务绑定 Catalog、Promotion、Shipping，D1 为 `space-vanta-bundle-db`。Cron 为 `15 4 * * *`。根健康路由报告 D1、Catalog、Shipping、Promotion bindings ready。\n- `space-vanta-shipping-intelligence` 当前部署版本标记 `001H-R47.1-AIR-ONLY-GUIDANCE-PRIORITY`；服务绑定及 D1 bindings 与截图所示一致，未配置 Cron。`/health` 与 `/markets` 返回 200。\n- 真实公开只读链路：Catalog `GET /catalog/bundle-pool` 和 Bundle `GET /bundle/pool` 均返回 200，Bundle 源码通过 Catalog service binding 获取 pool 响应；US/GB/CA 三市场返回均成功。来源标记为 `worker_catalog_live`、spec `SV-SPEC-04-v2.1`。两端汇总一致。\n- 用户最新核对口径（2026-12-07）：当前实际在 collections 中的商品总数应为 **41 个唯一商品，不含单个 variants**；这 41 个商品的 Bundle 池归属预期对全部市场一致、都可被各市场访问。该 41 是当前清单验收口径，取代旧快照 39 products 的预期值；旧脱敏文件的 39/136 仅保留为历史快照，136 variants 未由本次回执重新确认。\n- live Catalog/Bundle API 的 US/GB 返回 41 个 item rows，CA 因 `caNonFoodOnly=true` 返回 14 rows；API schema 同时含 `skuId`、`variantId` 和可空 `shoplineProductId`，单凭 row count 不能断定为 41 个唯一商品。所有市场实际产品身份数需按 Catalog contract 的 product identity 字段去重，并以用户确认的 41 商品口径核对。此处记录为 `PENDING_USER_RECONCILIATION`，不将旧文件计数差异直接判错；核对后若仍有明显差异，才判 roster smoke FAIL。\n- `Bundle pool 全球成员一致` 与 `CA 商品可购买/可展示` 是两个验收轴。此前用户锁定的加拿大首月 13 款非食饮门控仍在记录中；本次“41 款全部市场可访问”可能指全局池注册/识别，也可能表示取消 CA 展示/购买门控。此语义待用户明确，不擅自移除或改写既有 CA 门控。所有 ID 明细均未写入本 CR。\n- 对 Cloudflare 部署源码做内存只读分析：Bundle 的公开 pool route 使用 Catalog binding 动态取数；对三份 deployed script 的 18–22 位连续数字硬编码扫描均为 0 命中。此扫描不代替 D1 roster 核对。\n- Shipping 真实 `/quote` 冒烟从 `https://spacevanta.com` 来源发送了 US/GB/CA × 3/4/5/6 组请求（合成 10000 minor-unit 运费输入），共 12 次均 HTTP 200，返回线上 R47.1。固定金额下各件数解锁结果不变：US/CA 海运轨道为 unlocked，空运未解锁；GB 海/空轨道均 unlocked。该测试证明 quote endpoint 可响应，不证明已实现用户锁定的 4/5/6 件双档货运折扣。首次从 Worker.dev 浏览器来源请求被 CORS 403，未写入数据。\n- 未调用 Bundle `POST /bundle/evaluate`、admin、sync 或 Cron handler：生产实现会向 `bundle_cart_idempotency` 执行 `INSERT OR REPLACE`，违反本轮禁止修改 D1 的边界。故本轮未完成带 Bundle evaluate 的全链路写请求 E2E。Cloudflare API 的直接 D1 读取也因连接缺少 `d1.read` / `d1.metadata_read` 权限而无法进行。\n- 本地仓库分支 `cx/bundle-shipping-cloud-audit` 从 `cx/bundle-shipping-sim` 开出，HEAD 基于 `2f34bb3`。仓库本地 Bundle 仍标记 `BUNDLE-WORKER-010K`，Shipping 源文件标记旧版 `001G-R39-FESTIVAL-POOL`；`cx/theme-v2-backend` 缺失 `workers/catalog/src/index.js` 且 Bundle 仍为旧版 010K 主体。它们与当前生产模块化 Catalog/Bundle 和 Shipping R47.1 不同。为遵守“禁止修改源码”边界，没有把线上源码覆盖/导入仓库源码；本轮只在内存检查 Cloudflare 部署内容并请求其公开只读 API。\n- 本轮未写生产 D1/R2、未变更 Worker 源码/配置/绑定/Cron/secret，也未执行部署、Shopline 写入或 Cloudflare 资源修改。\n\n## Bundle 池动态自动检录与 D1 校准（新增需求，API 契约待用户提供）\n\n- Bundle 池成员不得依赖源码固定商品 ID。Catalog 权威 API 应动态提供池归属、商品/variant 身份、启用状态及市场门控；Bundle 使用 service binding 消费结果并维护自己的 D1 roster。\n- 当前可见 Bundle Cron 已为 `15 4 * * *`（UTC 表达式），Catalog Cron 为 `0 4 * * *`、`*/15 * * * *`。新增检查任务究竟复用现有 Bundle scheduled handler 还是增加独立频率，待用户确认 API 名称、返回契约及期望周期；不得改现有 Cron。\n- 校准需幂等并有运行状态、来源版本/游标和汇总差异；只有全量分页成功且 schema/完整性校验通过，才允许标记缺失成员停用。上游失败、空响应、部分分页、结构变化或并发运行时保留 last-known-good roster，不得清空 D1。\n- 沙盒验收需覆盖动态成员新增/移池/停用、重复运行稳定、分页失败与重试、API 超时、空/部分响应、并发 Cron 和恢复最近有效名单。生产 D1 更新不在当前授权内。\n- 等待用户提供 Catalog API 名称/入口与 method、认证方式（不发送密钥值）、查询参数、响应字段、分页/完整性标志、来源版本语义，以及新增 Cron 的周期。收到后先补充契约与本地隔离验证计划。\n\n## 计划实施与验收顺序（批准后）

1. 在不改源码的情况下建立清晰本地基线和隔离沙盒；保护现存未提交的 Wrangler/package 文件，不切换或覆盖用户工作区状态。
2. 先按“源码变动前置门”完成真实数据只读快照模拟轮与现有三 Worker 链路冒烟。未通过不进入后续步骤。
3. 冒烟 PASS 且 BACKEND request 获批后，只读核对三 Worker 契约、表结构与路由；将 catalog 字段消费、bundle → shipping payload 和回包字段写入兼容契约。
4. 使用脱敏 39/136 数据和脱敏 Shipping classes 构建本地隔离 D1；按 worker 的迁移/导入脚本加载，不连生产。
5. 验证 Catalog 资格事实与 Bundle 决策、Bundle 服务绑定调用 Shipping、Shipping quote 经 Bundle 返回调用方；覆盖 3/4/5/6 件、US/UK/CA、跨 pool、Scene、Air-only 排除、MTO、服务超时/错误回退。
6. 交付 `verify/cx/WORKER_SANDBOX_R<n>.md`、`verify/cx/SECURITY_SELF_CHECK_R<n>.md`、本地 `wrangler dev --local` 配置/测试、契约、迁移、CHANGELOG、DEPLOY 和回滚说明；更新 REGISTRY 与 CX 记录。沙盒未有证据前，状态不得标成 E2E PASS。

## 不在本 CR 授权范围内

- 生产部署、线上 D1 写入/迁移、Shopline 写入、R2 规则变更、绑定/变量/secret 变更。
- 合并或关闭远端 PR、推送远端分支、修改前端或任何 Checkout 内容。
- 修改 `protected-data.json` 或生产 shipping 源数据。

## 状态

`STATUS: SOURCE_FROZEN_PENDING_THREE_WORKER_E2E_AND_REVIEW`  
`NEXT: 已完成 Cloudflare 部署只读核查及公开只读 API 冒烟；Catalog→Bundle pool 查询与 Shipping R47.1 quote 均有 200 响应。当前唯一商品基线按用户最新回执为 41，旧 39/136 文件仅为历史快照；需按 API product identity 去重核实。CA 返回子集与“全部市场可访问”的关系待澄清，暂保留此前 CA 门控规则。用户确认后的清单为最终验收基线；确认后仍有明显差异才记 smoke FAIL。D1 直读因连接权限缺失；完整 Bundle evaluate 因会写 D1 未执行。等待 Catalog API 契约/期望 Cron 周期、可验证的 D1 只读权限、CA 门控语义及 carrier-service 同源核验路径。所有源码和线上资源变更冻结，须用户另行明确批准。`

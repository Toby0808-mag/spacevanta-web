# 施工方 学习记录

用途：每次新尝试的失败点与通过点；每次施工前先过一遍；"基本盘"是已验证可用的写法/语言，新路线跑不通时的最后保底。
标签用英文小写、逗号分隔（如 shopline-syntax,hotspot,glb）。行内不要写 `|`。

## 1. 基本盘 BASELINE（BASE|id|标签|可用写法/语言|验证证据|来源）
<!-- BASELINE -->
BASE|B001|workers|既有 Worker：market-festival、shipping-intelligence、bundle、mto-status、promotion（Cloudflare Workers + D1）；mto-model、catalog 为 DEFERRED|来源：项目文档；首次接手时须核实并补写具体可用写法|种子
BASE|B002|contracts|既有接口登记见 contracts/ENDPOINTS.md（如 /v1/shipping、/market/active）|来源：项目文档；参数名以线上实际为准，核实后补写|种子
<!-- /BASELINE -->

## 2. 施工前已读 REVIEWS（REVIEW|时间|分支|标签|看到的失败条数）
<!-- REVIEWS -->
REVIEW|2026-12-10 10:43|cx/privilege-v2-source-mechanisms|d1,privilege,shipping,workers|0
<!-- /REVIEWS -->

## 3. 尝试 TRIES（TRY|id|时间|分支|结果|标签|目标|要点（失败点/通过点）|与已失败路线的不同）
<!-- TRIES -->
TRY|T0001|2026-12-10 10:43|cx/privilege-v2-source-mechanisms|PARTIAL|d1,privilege,shipping,workers|S1/S2/S3 与 Bundle/Shipping 本地验证|Cloudflare 元数据只读核对。Privilege 43 项通过。历史 Stage 4-B 32 项在候选 Bundle 与归档 Shipping 上通过。最新 main 的 Shipping 版本偏差在 Step 0 记录。|-
<!-- /TRIES -->

## 4. 成功记录 SUCCESS（SUCC|id|时间|标签|下轮/其他方向可走）
<!-- SUCCESS -->
<!-- /SUCCESS -->

## 2026-12-10 · Privilege 工人基线

- Promotion 现网 `PRIVILEGE_DB` 指向 `space-vanta-privilege`（`f3621f75-3c21-40c0-9b96-0eebab87063e`），服务绑定 `CATALOG`、`SHIPPING`，无 Cron。表、变量名和 Secret 键只读见交付 Step 0。
- r004 旧席位查询、盒校验和成单扣减均受 `PROMOTION_V2_LIVE` 与服务绑定控制。折扣同步 Cron 为 `15 4 * * *`，由 `AUTO_DISCOUNT_SYNC_ENABLED` 控制。
- R47.1 的报价计重与 Sea Perk 使用不同数据。在 Catalog 有分类记录但不属于活动 Bundle 付费池的礼遇品照常计重，减免不计该件。主干 Shipping 仍是更早版本。

## 2026-12-10 · Option A 收口

选项 A 保留同一付费盒的 S1 满赠和 5%／8%／10% Routine Saving。真实 SKU 种子从 Catalog 与 39 个活跃 Bundle 商品交叉核验，候选初始停用。签署的 CF 批准已找到，Cloudflare 连接仍拒绝生产 D1 写入。批准单回滚目标与当前 Promotion 活跃版本不同。申请单已在 GitHub 和 Drive 逐字节核对。

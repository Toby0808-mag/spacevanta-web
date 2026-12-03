# NOTIFY：商品池最终标识对齐状态通知（Bundle Pool 部分商品待上传）

- **状态**：`NOTIFY / PENDING_MERCHANT_PRODUCT_UPLOAD`
- **日期**：2026-12-03
- **涉及 Worker**：`space-vanta-catalog` (`catalog-r002`, Schema `0003`)、`space-vanta-bundle` (`bundle-r003` -> `bundle-r004`, Schema `0003`)
- **适用范围**：Shopline 店铺 `space-206e.myshopline.com` 商品元字段 / 标签入池与自动折扣码激活

---

## 一、 已实机验收就绪的现网基础设施（100% PASS）

1. **Shopline 21 项元字段定义权限已全部解锁**：`POST /catalog/admin/ensure-metafield-definitions` (`dryRun: false`) 返回 `21/21` 全部 `HTTP 200`（`20` 项已有定义更新为 `access.admin = "NONE"`，`sv_catalog.form_factor` 自动补建）。
2. **双库 `0003` 增量迁移已落库**：`space-vanta-catalog-db` 与 `space-vanta-bundle-db` 均已完成 `0003` 表结构扩展。
3. **跨 Worker Service Binding 与空池护栏已通**：`POST /bundle/admin/sync-discounts` 实测连通 `env.CATALOG`，并因真实入池商品数为 `0` 正确触发 `status: "awaiting_entitled_products"`（零全店误折，完全保护 MTO 家具）。
4. **Compliance Sanitizer 实机生效**：全店 82 款在架商品中已自动拦截 11 款禁限品（蜂蜜、洗碗机/制冰机、未标 UN38.3 锂电、美区反倾销木柜等），公网零泄漏。

## 二、 NOTIFY 挂起原因（非工程阻塞）

- 当前 Shopline 店铺中 **Bundle Pool 的部分规划商品尚未上传/补齐**，仅极少量测试项填过元字段；在商品未齐备前暂不执行最终全量商品标识冻结与生产 4 档折扣码创建。

## 三、 后续商家补齐商品后的三步恢复动作（零改代码）

1. **上传商品并标注入池信标（二选一）**：
   - 元字段方式：填写商品 `sv_catalog.pool_id`（`pool_1`..`pool_5`、`mto_bespoke`、`privilege_tasting`），不参折单品填 `sv_catalog.discount_eligible = false`；Scene 集合填 `sv_scene.enabled = true` + `sv_scene.anchor_pool`；
   - 极简标签/注释方式：商品打 Tag `sv_pool:pool_1`..`sv_pool:pool_5`（不参折打 `sv_discount:off`），集合描述写 `<!-- sv_scene:pool_4 -->`。
2. **执行 4 轮滚动全量同步**：连续 4 次调用 `POST /catalog/admin/sync-now`（`{"mode":"full","includeDiag":true}`）扫完全店商品与集合，确认目标商品均翻转 `checkoutReady: true`。
3. **激活自动建码**：先调 `POST /bundle/admin/sync-discounts {"dryRun":true}` 核对 `entitledProductCount` 白名单，再调 `{"dryRun":false,"apply":true}` 自动在 Shopline 后台生成 `SV-ROUTINE-5 / 8 / 10 / 10-PRIV`。
   - *(附注：复检 `SV-HOME-SHEARS-GREEN-1` 等非食饮工具标题，若被误标为 `QUARANTINE_ANIMAL_DAIRY_FRESH_CHOCO` 可按实测标题微调白名单正则。)*

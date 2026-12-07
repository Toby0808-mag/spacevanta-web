# Bundle → Shipping 本地真实数据模拟轮：只读数据补齐请求

日期：2026-12-07  
用途：本地隔离 Worker 沙盒的真实数据模拟轮（不写生产）；对应 `CR-bundle-shipping-local-continuation.md`。  
执行人：用户从 Cloudflare 控制台或已批准的只读导出通道执行。Codex 不执行生产读取命令。

## 请提交的文件

请在对话中上传以下两个脱敏 JSON 文件（不要放进仓库）：

> 用户已在 2026-12-07 回执称两份文件随消息上传，并提供快照时间 `2026-12-06T23:20:00Z`、来源与计数。但本轮用户指定的 `/Users/huzetao/Downloads/` 路径均返回文件不存在；当前执行环境未检测到附件内容。以下列为收到文件后的核验规格，不代表文件已读取。

### 本轮新增校准字段（用户文字已确认，附件到达后校验）

- `bundle-pools.sanitized.json`：应含 `confirmedCollectionBoundaries`（三主类集合和 Cocoa Moment Scene 与五池独立、全球同池、加拿大食饮门控留在 Catalog/市场层）；`confirmedRuleCalibrations`（整盒 `box_wide`、双布尔资格解耦）。Pool 商品节点仅含 `productId`、`variantIds`、`active`。
- `shipping-classes.sanitized.json`：43 行唯一商品，即五池 39 款 + Cocoa Moment 的 4 款非 Bundle 商品；分类计数为 Regular sea 33、MTO sea 5、Air Only + Regular 4、Air Only + MTO 1。应保留 `catalog_products` 的 `mode` / `air_only` 与 `ship_classes` 的 `klass` 双重映射；每行有 `freightDiscountEligible`（Air Only 必须 false）。
- 顶层 `confirmedFreightBenefitCalibration` 应锁定线上 R47.1、discount fallback `[5, 8, 10]`、普通海运及混装/MTO 的 4/5/6 件档位，以及六件空运抵扣“基础海运 + USD 3、封顶于基础空运”的规则。
- 本段来自文字校准说明；附件未到达前不代表已读取或完成字段/行数核验。

### A. `bundle-pools.sanitized.json`

结构示例（只保留链路验证所需字段）：

```json
{
  "snapshotAt": "2026-12-07T00:00:00Z",
  "source": "space-vanta-bundle-db / read-only export",
  "cycles": [
    { "id": "<active cycle id>", "status": "active", "startsAt": "<ISO>", "endsAt": "<ISO or null>" }
  ],
  "tiers": [
    { "cycleId": "<active cycle id>", "min": 3, "percent": 5 },
    { "cycleId": "<active cycle id>", "min": 4, "percent": 8 },
    { "cycleId": "<active cycle id>", "min": 6, "percent": 10 }
  ],
  "pools": [
    {
      "collectionId": "12278190337651252987121170",
      "title": "Coffee & Tea Rituals",
      "active": true,
      "products": [
        { "productId": "<Shopline product id>", "variantIds": ["<variant id>"], "active": true }
      ]
    }
  ]
}
```

包含以下五个 pool 的全部 active 商品 ID 与 variant ID：

| Pool | Collection ID | 进度记录计数 |
|---|---:|---:|
| P1 Coffee & Tea Rituals | `12278190337651252987121170` | 10 products / 14 variants |
| P2 Smart High-Fibre Breakfast | `12278190337734635752141170` | 7 / 9 |
| P3 Clean-Label Desk & Pantry Snacks | `12278190337792517148721170` | 7 / 28 |
| P4 Compact Bar & Tabletop Tools | `12278190337845533152651170` | 8 / 26 |
| P5 Custom Gift Studio | `12278190337913816413661170` | 7 / 59 |

商品只需 ID/variant ID/启用状态/所属 pool。**不要导出**顾客、订单、邮箱、地址、Shopline token、secret、商品描述、图片 URL、成本或供应商信息。请附 D1 当前只读 schema 相关列名，或 `PRAGMA table_info` 的输出（只含表结构，不含数据）。

### B. `shipping-classes.sanitized.json`

仅需当前 Shipping 实际使用的商品分类列和记录。用户回执口径为 **43 个唯一 productId**：Regular 可海运 33、MTO 可海运 5、Air Only + Regular 4、Air Only + MTO 1；其中 Cocoa Moment Scene 5 行，含 1 行与 P5 交集：

```json
{
  "snapshotAt": "2026-12-07T00:00:00Z",
  "source": "space-vanta-bundle-db / read-only export",
  "classes": [
    { "productId": "<Shopline product id>", "airOnly": false, "mto": false, "seaEligible": true }
  ]
}
```

请按实际 schema 映射；如现表用 `kind`/`mode`/`lane` 而非上述字段，请保留原列名并附字段含义。只需覆盖五个 pools 的商品，加上 Cocoa Moment Scene `12277636759469311961031170` 中与这些 pool 有交集或需用于 Scene 用例的商品。不要提交运费地址/订单信息。

## 已提供的文字回执（待附件核验）

- `snapshotAt`: `2026-12-06T23:20:00Z`。
- Bundle 快照来自 `space-vanta-bundle-db` 只读 schema/cycles/tiers 实机核验及已落库的五池权威 Roster v2；包含 cycles、tiers、pool_collections、pool_items 的 PRAGMA 表结构。
- Shipping 分类来自 `space-vanta-catalog-db` `catalog_products`（mode、air_only）与 `space-vanta-bundle-db` `ship_classes` 的兼容映射。
- 五池：P1 10/14，P2 7/9，P3 7/28，P4 8/26，P5 7/59；Cycle 01 active tiers 为 3→5%、4→8%、6→10%。
- 脱敏回执：已移除顾客/订单、密钥、邮箱、地址、商品描述、图片 URL、成本与供应商信息；未执行生产写入、migration 或部署。

上述均为用户文字陈述，只有实际附件到达后才能标记文件级核验完成。

## 数据完整性回执（附件核验后填写）

请另附简短文字：

- 两份文件的 `snapshotAt`（UTC）与导出来源；
- 每个 pool 商品数、variant 总数；
- `tiers` 当前有效记录（用户进度口径应为 5% / 8% / 10%，若 D1 不同请原样导出并注明，不要改库）；
- Shipping class 导出总行数；
- 是否已移除顾客/订单字段、密钥及其他个人信息（应为“是”）。

不需要也不要提供 Cloudflare 登录信息、API token、`.env`、完整数据库文件或生产连接串。不要运行任何 `INSERT`、`UPDATE`、`DELETE`、migration、Wrangler `--remote` 或部署命令。

## 本地收到后的处理

收到文件后先检查 schema、行数和脱敏情况；真实数据只放本地隔离沙盒临时目录，不复制到 Git 跟踪目录。然后在不修改 Worker 源码的情况下完成本地数据模拟/冒烟，报告仅记录 `MODE: SIM_REAL_DATA`、快照时间、计数、规则差异点和测试结论，不记录真实 ID 或商品明细。覆盖 US/UK/CA 的 3/4/5/6 件篮子、跨池、Cocoa Moment、常规海运档、MTO 混装含 6 件空运偏好及 Air-only 混单。全部前置冒烟 PASS 后提交报告供用户审阅；只有用户审阅放行后，才进入源码改动。

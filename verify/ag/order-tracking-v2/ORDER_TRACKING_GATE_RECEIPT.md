# Order Tracking v2 Standalone R1 · 门禁回执

基线 `fb8cad73df4dcf46b24fc063b693d746854c1163`，分支 `ag/ext-order-tracking-v2`。

| 门禁 | 独立评审口径 |
| --- | --- |
| CSS | `STRICT_HEX=1`、0 裸 Hex、0 `!important`、所有新增样式位于 `@layer sv.template` |
| 10 项硬锁 | Git 二进制 diff 为 0 B。Checkout、Workers、Contracts、protected-data、TOOL_POLICY、gitignore、FX core、FX registry、模板运行时、Customer Help |
| `sv-eco-store.js` 与既有主题文件 | 0 B，模板路径均为新增 |
| 生产切流 | Worker 设置为空，生产邮箱验证，邮编仅位于独立预览 |
| 整仓治理闸 | AG 学习日志、全局及模板代码清单等整仓接入材料留在 Step 2B-R1 接入轮。独立评审仅验证本单范围的零差异和浏览器证据 |

复验命令：

```sh
STRICT_HEX=1 node verify/ag/order-tracking-v2/gate.mjs fb8cad73df4dcf46b24fc063b693d746854c1163
git diff --check fb8cad73df4dcf46b24fc063b693d746854c1163
```

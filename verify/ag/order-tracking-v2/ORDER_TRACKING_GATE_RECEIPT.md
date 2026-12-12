# Order Tracking v2 Standalone R2 · 门禁回执

| 项目 | 独立评审口径 |
| --- | --- |
| 对照 | `fb8cad73df4dcf46b24fc063b693d746854c1163`；合同 Git 对象 `6929b260eba460e1a479bd4889aef5aad9e72000` |
| CSS | `STRICT_HEX=1`；0 裸 Hex、0 `!important`，全部新增规则位于 `@layer sv.template` |
| 硬锁 | 10 项硬锁、`sv-eco-store.js` 以及已有主题文件的二进制差异 0 B |
| Worker 端点 | `sv_endpoint_mto_status` 默认为空。前端公开路径白名单单测、私有接口词扫描、浏览器零外域请求 |
| 契约 | Draft 2020-12 直接读取封版 Git Blob，离线注册引用。覆盖六组订单和四组 MTO 请求，并包含可空航线、普通合箱、异常、未发布节点及终态负例 |
| 外链与文字 | 墨色下划线承运链接，CA 非食品演示、Studio Companion Perk、东莞仓固定名称、7-Day Dispatch |
| 浏览器独立验收 | 六格 CLS 0.0000、交互 p95 24–40 ms，三个 PNG 纯白像素为 0。零长任务为 4/6，详细归因见预览验收报告 |
| 全局整仓接入 | 接入审批、既有宿主文件和治理清单留在 Step 2B-R1 接入轮 |

```sh
STRICT_HEX=1 node verify/ag/order-tracking-v2/gate.mjs
git diff --check fb8cad73df4dcf46b24fc063b693d746854c1163
```

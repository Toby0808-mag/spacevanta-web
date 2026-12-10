ROUND: R200
WORKER: promotion,bundle
RESULT: PARTIAL

- App Proxy 复用签名规范，校验时间和来源；公开路由忽略客户端顾客 ID。内部核销需限时 HMAC 且拒绝浏览器来源。
- 预选、试算和协同核销许可无 D1 写入。通行码按市场与首发项验证 HMAC，通过 Worker 限频绑定限制客户端与首发项尝试率。
- CA 两项食品标记缺一即拒绝。合格件数重查 Catalog 与 Bundle 活跃池。R47.1 仅从本地归档读取。
- 候选未配置实际 Shopline 满赠规则、首发结账约束或可信成单硬核销。线上设置与数据只读。

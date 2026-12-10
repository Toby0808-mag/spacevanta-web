BRANCH: cx/privilege-v2-source-mechanisms
BASE_SHA: 5254a454ff
REDELIVERY: no

## 新增
A|requests/BACKEND/stage4-b-privilege-v2-source.request.md
A|verify/cx/SECURITY_SELF_CHECK_R200.md
A|verify/cx/WORKER_SANDBOX_R200.md
A|verify/cx/privilege-v2/sandbox.test.mjs
A|verify/cx/privilege-v2/shipping-fixture.inc
A|workers/CHANGE_NOTE.md
A|workers/bundle/src/privilege-claim.js
A|workers/production/promotion/wrangler.toml
A|workers/promotion/migrations/0001_privilege_v2_source_and_paid_reserve.sql
A|workers/promotion/migrations/0002_seed_mvp_privilege_v2.sql
A|workers/promotion/src/privilege-mechanisms.js
A|workers/promotion/src/privilege-policy.js

## 删除

## 修改
M|contracts/ENDPOINTS.md
M|workers/REGISTRY.md
M|workers/bundle/src/index.js
M|workers/promotion/src/index.js

## Option A 收口

- 同享规则已通过 43 项 Privilege 测试和 32 项 Stage 4-B 归档回归。对照测试包括 3/4/6 个付费件的 5%／8%／10% 档位、零元赠品不进小计、无满赠映射时折扣保留。
- [Privilege TAP](PRIVILEGE.tap) · [Stage 4-B TAP](STAGE4B.tap) · [Shipping 补测](SHIPPING_COMPANION.tap) · [18 冻结文件](FROZEN_SCOPE.md)
- [现网绑定与执行回执](LIVE_EXECUTION.md) · [Quick Edit 模块清单](STEP0.md) · [ZIP SHA-256](QUICKEDIT_ZIP_SHA256.txt)
- [合入门禁全文](MERGE_GATE.txt) · [输入 SHA-256](SOURCE_SHA256SUMS.txt) · [申请单同步](交付元数据/UPLOAD_SOURCE.md)

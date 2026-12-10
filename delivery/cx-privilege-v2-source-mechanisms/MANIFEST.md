BRANCH: cx/privilege-v2-source-mechanisms
BASE_SHA: 913775a923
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
A|workers/promotion/src/privilege-mechanisms.js
A|workers/promotion/src/privilege-policy.js

## 删除

## 修改
M|contracts/ENDPOINTS.md
M|workers/REGISTRY.md
M|workers/bundle/src/index.js
M|workers/promotion/src/index.js

## 验证与状态

- [Step 0 只读证据](STEP0.md) · [复现方式](REPRODUCE.md) · [保护范围](FROZEN_SCOPE.md)
- [Privilege 43 项 TAP](PRIVILEGE.tap) · [Stage 4-B 32 项 TAP](STAGE4B.tap) · [Shipping 赠品实重对照](SHIPPING_COMPANION.tap)
- [合入闸全文](MERGE_GATE.txt) · [生产候选输入 SHA-256](SOURCE_SHA256SUMS.txt) · [全文档 SHA-256](交付元数据/SHA256SUMS.txt)
- 本地候选。Drive 和 GitHub 双端同步待确认，BACKEND 审批待用户通过治理提交。

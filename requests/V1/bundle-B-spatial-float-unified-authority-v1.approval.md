# bundle-B-spatial-float-unified-authority-v1.approval.md（用户正式签批单 · V1）

REQUEST_ID: bundle-B-spatial-float-unified-authority-v1
TYPE: V1 (Spatial Float Unified Shell + Single-Model Dual-Permission Boundary + Compact Layout Variants)
KIND: M-E
APPROVED_BY: user
APPROVED_AT: 2026-12-03
STATUS: APPROVED
REQUEST_SHA256: 192751e2020f39495a726ad0638a6c25cb7f941b023c3271cfad015edfaf4b27
CAP_APPROVED: 3360000
BUDGET_POOL: AB_SHARED_WEEKLY_POOL (P1+V1+P2 Combined Hard Cap: 8,960,000 non-stacking)
TIER_SCOPE_APPROVED: ALL
BASE_DEPENDENCY: Must branch from P1 (`bundle-B-cold2d-realcard-mapping-p1`) upgraded Child_Tray_B & 6-Bay Cold 2D base

MANDATORY_CONSTRAINTS:
1. 唯一源模型同形异权：首页融合态与 `/pages/bundles` 独立页 100% 共享完全一致的 `Child_Tray_B` 3D 视觉、光影与点击空间升维悬浮态，仅通过 `permissionScope: single_pool | cross_pool_plus_scene | ms_embedded` 区分开放度（首页单池；独立页跨池 `<=2` + 直装 Scene 标杆单品 + 48h 轻定制）。
2. V1 布局形态对比跑测：交付 `V1-Float-A（底轨紧凑悬浮坞）` vs `V1-Float-B（侧翼一体化悬浮抽屉）` 双端（1280×800 & 375×812）同机位实机对比，彻底废除独立页双重 `Open Bay` 割裂列表，保留单一真源槽位视图。
3. 业务合规底线：严格保留 `/en-ca/` 非食饮过滤、5–9 月热敏换品、空 Handle 安全置灰、Z1 成交按钮与数字零动效、`G-0` 只读 `llmCallsCount === 0`；严禁触碰主干、已冻结 L5、`checkout*`、`protected-data.json` 与线上 `workers/`。
4. 沙箱与交付：隔离写入 `u-runs/ag/VP/V1/bundle-B-spatial-float-unified-authority-v1/_trial/`，输出双方案对比图与量化表提审决胜后接入 P2 终态。

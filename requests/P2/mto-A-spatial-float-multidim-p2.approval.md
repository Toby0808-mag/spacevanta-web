REQUEST_ID: mto-A-spatial-float-multidim-p2
TYPE: P2 (Unified 1+4 Spatial Float Overlay + 4-Way Real-Time Selector Sync + Shell Consolidation + SFX-3 Dual-Mount Ack)
KIND: M-E
APPROVED_BY: user
APPROVED_AT: 2026-12-03
STATUS: APPROVED
REQUEST_SHA256: 0d06abe99ae6bae189948d7e8f8fd394da52c181db1ba67fb85c19b01ca1377c
CAP_APPROVED: 2800000
BUDGET_POOL: AB_SHARED_WEEKLY_POOL (Standard Tier · Combined P1+P2 Hard Cap: 4,480,000 non-stacking; supersedes original V1 CAP 2,800,000)
TIER_SCOPE_APPROVED: ALL
BASE_DEPENDENCY: Must strictly execute AFTER P1 (`mto-A-precision-anchors-detail-p1`) passes Gate A/B/C & DeltaE2000 <= 2.0 self-check
SANDBOX_SCOPE: u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/

MANDATORY_CONSTRAINTS:
1. 统一 1+4 空间升维悬浮态与壳层收口：在 `sv-driver-hub.js` + `SVRootPortal` 上落地统一 MTO 悬浮容器（`data-sv-overlay-kind="float-3d"`），消除 `sv-mto-showcase` / `sv-mto-studio` / `sv-mto-spine-studio` / `sv-mto-template-refinement` 四壳割裂，首页与 `/pages/mto` 共用同源 `SV_MP_MTO_STAGE_V1C_v02` 视觉、4100K 光棚与驱动引擎。
2. 四向双向实时联动（`<= 120ms`、`CLS = 0.000`、`INP <= 200ms`）：`S0`（0 WebGL / 0 GLB）点击零跳变升维，桌面 `1440×900` 左右分屏、移动 `375×812` 紧凑底舱（`scrollWidth === 375`），`Esc`/外缘无损归焦释放（5 轮 `dispose()` 漂移 `<= ±2`）；1+4 卫星换槽严格执行 `C2`（`140ms` 淡出 + `220ms` 临界阻尼 `zeta=1.0, omega=9.2` 零过冲）；Track A 铭文/杯型与 Track B `cm/in` 公差滑杆实时驱动 3D 铭文与包络标尺，点击 3D 热点 `01/02/03`（`>= 44×44px` + `12px` 死区）反向高亮公差卡与 `Approved vs Declined`。
3. 同形异权与先审后批合规闸：
   - 首页悬浮态（`authorityMode: "home_preview"`）：仅作快捷预设预览与 `$0` 说明，禁嵌完整提交表单，主 CTA 带参无损跳转 `/{market}/pages/mto?slot=...&engrave=...&dim_w=...&dim_d=...&dim_h=...&unit=...&zero_reset=1`。
   - 独立页悬浮态（`authorityMode: "studio_full"`）：全量开放尺寸公差、检定章、Track A 写入 `sv_routine_draft_v1` 并入 Routine Box、Track B `$0` 72h 可行性评估提单（`workers/mto-status` 0 改动，Z1 提交区 `I0` 0ms 异步发出 + 3 连点幂等）及 `SV-XXXX-XXXX` 状态查询（动态读 `hold_hours`，缺值整行 `hidden`）。
4. `SFX-3` 双挂点落印与全局红线：拿到请求码瞬间并行驱动 `SVFX_pedestal_ack` + `SVFX_seam_spine_out` `<= 420ms` 鼠尾草暖绿×蓝缝落印微光（视口光晕 `<= 2.0%`、`W/C >= 2.51`、`alpha <= 15%`）；`?sv_motion=off` / 减动效强制 `0ms` 直切；通过 5 类 `SFX-3` 故障注入静默退 `r1 / cold_2d`；严守 `SMART_MODEL_SLOT_MTO_G0` 零 LLM 调用、运营主体锁定广东空间跨境（香港仅限 Stripe 收款，`Sold by = 0`、`HK$ = 0`）及品牌词 `translate="no" class="notranslate"`。

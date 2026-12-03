REQUEST_ID: mto-A-spatial-float-multidim-p2
TYPE: P2 (Unified 1+4 Spatial Float Overlay + 4-Way Real-Time Selector Sync + Shell Consolidation + SFX-3 Dual-Mount Ack)
KIND: M-E
TIER_SCOPE: ALL
REVIEWED_BY: Gemini
REVIEWED_AT: 2026-12-03
BASE_ASSET_VERIFIED: Must branch from P1 (`mto-A-precision-anchors-detail-p1`) precision GLBs, 3-anchor visual mapping & Cold 2D base
SUPERSEDES: requests/V1/mto-A-spatial-float-selector-upgrade-v1.request.md (SHA256: fbf1d46b917065e7b238c24171b312bdb235a816127d6f35536d1d9f81273d20)
REQUEST_SHA256: 0d06abe99ae6bae189948d7e8f8fd394da52c181db1ba67fb85c19b01ca1377c
CAP_REQUESTED: 2800000
VERDICT: PASS_AS_UNIFIED_FLOAT_BENCHMARK

EXECUTION_CONSTRAINTS:
1. 强制串行与壳层收口：必须在 P1 通过 Gate A/B/C 与 `DeltaE2000 <= 2.0` 自检后启动；废除 `sv-mto-showcase` / `sv-mto-studio` / `sv-mto-spine-studio` / `sv-mto-template-refinement` 四壳割裂，在 `sv-driver-hub.js` + `SVRootPortal` 上为 MTO 建立统一空间升维悬浮容器（`data-sv-overlay-kind="float-3d"`），首页与 `/pages/mto` 100% 共用同一套 `SV_MP_MTO_STAGE_V1C_v02` 视觉、光棚与交互引擎。
2. 四向实时联动（`<= 120ms` · `CLS = 0.000` · `INP <= 200ms`）：
   - 空间升维入/退场：`S0` Cold 2D（0 WebGL / 0 GLB）点击零视角跳变升维至悬浮 3D 舞台 + 同屏定制选择器（桌面 `1440×900` 左右分屏、移动 `375×812` 上下紧凑底舱 `scrollWidth === 375`）；点击外缘/关闭/`Esc` 无损归焦释放，5 轮循环 `dispose()` 几何漂移 `<= ±2`。
   - 1+4 卫星 `C2` 换槽曲线：旧模型 `140ms` 微沉淡出 + 新模型临界阻尼（`zeta = 1.0, omega = 9.2, overshoot_mm = 0.0`）`220ms` 微升落位，同步刷新同屏选择器与板块 `1 -> 2 -> 3`。
   - 定制参数 ↔ 3D 锚点双向绑定：Track A 铭文/杯型与 Track B `cm/in` 宽深高滑杆实时驱动 3D 实景刻字与公差包络缩放并自动转角对准锚点（超界柔和回弹并标红线）；点击 3D 热点 `01/02/03`（`>= 44×44px` 热区 + `12px` 拖拽死区）反向切换高亮公差卡与 `Approved vs Declined` 清单。
3. 同形异权与先审后批风控铁律：
   - `authorityMode: "home_preview"`（首页悬浮态）：聚焦快捷铭文试写、预设公差预览与 `$0` 先审后批说明，严禁内嵌完整提交表单；点击主 CTA 携带 `slot / engrave / dim_w / dim_d / dim_h / unit / zero_reset=1` 无损跳转 `/{market}/pages/mto`。
   - `authorityMode: "studio_full"`（独立页悬浮态）：开放全量尺寸公差、CNAS/PONY 检定章、Track A 一键写入 `localStorage['sv_routine_draft_v1']` 并入 Routine Box、Track B `$0` 72h 可行性评估提交（`workers/mto-status` 零改动，Z1 提交区严格 `I0` 0ms 异步发出 + 3 连点幂等）与 `SV-XXXX-XXXX` 三向审核状态查询（动态读取 `hold_hours`，缺值整行 `hidden`）。
4. `SFX-3` 双挂点落印与合规护栏：返回请求码瞬间并行驱动 `SVFX_pedestal_ack` 与 `SVFX_seam_spine_out` 执行 `<= 420ms` 鼠尾草暖绿×蓝缝微光脉冲（视口光晕 `<= 2.0%`、`W/C >= 2.51`、`alpha <= 15%`）；`?sv_motion=off` / `prefers-reduced-motion` 下全量 `0ms` 直切；通过 5 类 `SFX-3` 故障注入静默退 `r1 / cold_2d`；严守 `SMART_MODEL_SLOT_MTO_G0` 零 LLM 调用、广东空间跨境唯一运营主体声明（`Sold by = 0 / HK$ = 0`）及品牌词 `translate="no" class="notranslate"`；试验件隔离于 `u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/`。

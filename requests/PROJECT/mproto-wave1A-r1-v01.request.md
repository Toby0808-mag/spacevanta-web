# 空间 1 Wave 1A 商品模型（mproto-wave1 · r1）前置施工立项申请（5+1 动态基底升格 × 6 款核心器物真立体化 × Cold P2 × CatalogFeedAdapter 合规细筛）

PROJECT: mproto-wave1A-r1-v01
GOAL: 依据 L1 测试任务单 `L1_mproto_wave1A_测试任务单_v01.md`（SHA-256 `bb033c78879611327c8e003bdd456eaeb3be89355e20ebdaab61b94f1ac14d9c`）与 45 SKU 对齐台账 `BUNDLE_POOL_45SKU_WAVE1A_ALIGNMENT.md`（SHA-256 `5c8cb99427d2d532a05c1420fbf29fefcb4f3fb9c763cfbe7ab55af109b7663e`），前置申请空间 1 Wave 1A（`KIND: M-P` · 目标精度档 `r1` · `hotspot_min = 0`）施工立项。严守红线（00 §5 / 04 §2）：**实际开工必须以 Gemini 完成 L2→L3→L4 并经 `design/` 分支落盘不可变 `design/model-product/mproto-wave1/X/L5/v01/` 且用户在 `gov/` 落签批准为唯一前提**；开工后在不触碰 `Child_Tray_B` 母盒本体与序列 B `L5@v02` 封存手稿、Checkout、`protected-data.json` 及线上 `workers/` 的前提下，一次完成 4 大任务组：A) `5+1` 套动态 `Auto M-Proto` 参数化基底母版升格（`pouch/tin_jar/stick_box/craft_box/flat_case` 升 `v1.1` + 新增第 6 格试吃迷你袋 `tasting_sachet`，`<=8,192 B`、`bbox.min.y===0.0000m`、独立 `MAT_AUTO_LABEL`）；B) `6` 款主力 Scene 核心器物去方盒真立体化（`P4-06` 双层竹架、`P4-04` 电子秤、`P5-08` 抹茶碗竹筅木盒[同源蒸馏自 `SV_MTO_PROD_P508_v02`]、`P5-04` 硅藻土铭牌垫、`P2-09` 255ml 扁方油嘴铁罐、`P5-02R` 滑盖无乳黑巧木盒，`160–480 tris`、`<=32,768 B`、`maxY<=26.5mm`）；C) 同源 `4000–4200K` 五面柔光暖棚批渲染 `7` 张 `320×320` 无白边 RGBA WebP 静帧卡（`borderAlphaMax=0`、边缘近白 `0.0%`、纯黑 `0.00%`、`DeltaE2000<=2.0`）并同步 `web/public/bundle-mproto-cold/`；D) `CatalogFeedAdapter` 合规细筛与契约同步（`/en-ca/` 首月升级单品级 `edible===false` 严筛精确锁定 16 款剔除 `P5-02R`/`P5-06`、Pool 2 文案对齐 `low-GI coconut sugar` 零 `squeeze honey` 残留、`schema.v1.json` 与第 6 格 `T3-A` 接入 `"tasting_sachet"` 且加站第 6 格禁派食饮试吃包），通过三层技术闸与双端实测后交付至 `sv-models/商品模型/mproto-wave1/X/X/L5@v01/正式交付/`。
CLASS: PRECISION
ASSET: B-r1
QUOTA_PCT: 1.8
QUOTA_TOKENS: 7560000
QUOTA_USD: 22.68
STEPS: 16
OVER_STANDARD: 否
BREAKDOWN:
  1) 全局资源预扫（04 §2A）与任务组 D：CatalogFeedAdapter 单品级 edible===false 双重门控（/en-ca/ 精确 16 SKU 剔除 P5-02R/P5-06）、Pool 2 文案对齐（low-GI coconut sugar）与 schema/T3-A tasting_sachet 绑定 ≈0.25%
  2) 任务组 A：5 套动态 Auto M-Proto 参数化基底升格 v1.1（pouch/tin_jar/stick_box/craft_box/flat_case）+ 新增第 6 格试吃基底 tasting_sachet（48–120 tris / <=8,192 B / 水密二流形 / MAT_AUTO_LABEL） ≈0.35%
  3) 任务组 B：6 款主力 Scene 核心器物真立体化重塑（P4-06/P4-04/P5-08[蒸馏自 SV_MTO_PROD_P508_v02]/P5-04/P2-09/P5-02R，160–480 tris / <=32,768 B / maxY<=26.5mm / bbox.min.y===0.0000m） ≈0.55%
  4) 任务组 C：同源 4000–4200K 五面柔光暖棚批渲染 7 张 320×320 无白边 RGBA WebP 静帧卡（6 Hero + 1 tasting_sachet），同步落位仓库与 web/public/bundle-mproto-cold/ 并刷新双目录 MODEL_MANIFEST.json 与 SHA256SUMS.txt ≈0.25%
  5) 全量三层技术闸与双端实机验收（T01 model_gate / T03 Khronos 0 Err·Warn·Hint / T02 three.js+R3F 双引擎加载 / T04 Playwright 144 帧 360° 环绕+闭盖 0° 零穿模与 /en-ca/ 16 SKU 回归验证） ≈0.25%
  6) L4 提审对接、清理 _trial 残留、生成 FINAL.md 与三端（GitHub 完整 / Drive 备份 / 对话增量包）同步交付 ≈0.15%
STOP: 步数≤16 / 成本≤1.8%（756万 token，严格落于 PRECISION Standard 2.0% 封顶内，计入 AB 共享周池 30%；严守 5h 窗口 <15% 闸门） / 须先完成 design/model-product/mproto-wave1/X/L5/v01 落盘与用户批准方可开工，12 个 GLB 全绿零穿模且获 L4_RESULT: PASS 即停
DRIVE_SYNCED: yes
SHA256: db2352d28bc742408aae4201e5101e2a62bd3ce26aa44f9a0e04352d9eff48da

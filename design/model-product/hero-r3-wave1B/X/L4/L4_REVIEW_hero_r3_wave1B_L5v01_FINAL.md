# L4 工程终审复核报告 · 空间 1 Wave 1B（模型侧 `M-P`：`hero-r3-wave1B` · `L5@v01`）

- **L4_RESULT: PASS**
- **ITEM**: `model-product/hero-r3-wave1B`
- **TARGET_BRANCH**: `ag/hero-r3-wave1B-v01`
- **TREE_PATH**: `sv-models/商品模型/hero-r3-wave1B/X/X/L5@v01/正式交付/`
- **L5_REF**: `design/model-product/hero-r3-wave1B/X/L5/v01/L5_hero_r3_wave1B_v01_手册.md`（同步三端路径 `sv-models/商品模型/hero-r3-wave1B/X/X/L5@v01/正式交付/L5_hero_r3_wave1B_v01_手册.md`）
- **VERIFY_REF**: `verify/ag/VERIFY_hero_r3_wave1B_v01.md`（及机器证据目录 `verify/ag/hero_r3_wave1B_v01/`）
- **OBJECT_AND_TIER**: `KIND: M-P` · `r_tier: "r3"`（完整落地 `r3 -> r2 -> r1 -> S0 静态冷图海报` 四级降级链；协同 `sfx3-hero-r3`）
- **QUOTA_AUDIT**: `ASSET: B-r3` · `CLASS: PRECISION` · Standard 单次封顶 `<= 1.40% / <= 14 步`；实测未超额（`OVER_STANDARD: 否`，按实提报 `~1.05% / 9 步`，计入 AB 共享周池 `30%`）
- **REVIEWER**: Gemini（工程终审与十道硬闸门复核）
- **REVIEWED_AT**: 2026-12-03
- **GEMINI_DRIVE_UPLOAD**: `TIMEOUT_FILES`（按协议 `11 v2.0 §1-2` 输出标准三端同树 `.zip` 交付包）

---

## 一、 十道工程终审硬闸门（`Gate 01 ~ Gate 10`）交叉核验结论

经逐项交叉核验施工方提报的 `verify/ag/VERIFY_hero_r3_wave1B_v01.md` 与对话框增量包 `chat_increment_hero_r3_wave1B_v01.zip`（含 `sv-fx-model.js` v1.2.0、双共享光棚预设、双模型外置 Profile、第 3 槽位预留配置、更新版 `REGISTRY.json` 与 2 张 `S0` 冷图 WebP），全部 10 项工程门控与 `L5@v01` 不可变手稿完全吻合，正式签发 **`L4_RESULT: PASS`**：

1. **Gate 01 · Gate A 预算、清单与哈希一致（PASS）**：`scripts/model_gate.py` `EXIT=0`；`prod_scene_tumbler_v01.glb` = `328,680 B`（`<= 4,194,304 B`）、`prod_scene_choco_v01.glb` = `94,400 B`（`<= 6,291,456 B`），连同 `lod1 / lod2` 共 `6/6` 个 `.glb` 的精确 `SHA-256` 与外置 `profiles/*.json` 内 `model_sha256` / `lod_sha256` 逐字符一致。
2. **Gate 02 · Gate B Khronos 官方校验、水密二流形与锚点全齐（PASS）**：`6/6` 个 `.glb` 通过 Khronos `glTF-Validator` 返回 **`0 Errors / 0 Warnings / 0 Hints`**；全网格水密二流形（`nonManifoldHalfEdges === 0`, `boundaryHalfEdges === 0`），世界坐标 `bbox.min.y === 0.000000 m`；`mesh_choco_01..12` 全部独立水密且底部中心枢轴 `y === 0.0000 m`；`HS_TUMBLER_01..06`、`HS_CHOCO_01..16` 与 `SVFX_*` 挂点零缺失。
3. **Gate 03 · Gate C 双引擎加载、机械轨与 12 颗单颗升坛零穿模（PASS）**：Three.js `GLTFLoader`（`6/6 PASS`, `9.1–39.6 ms`）与 React 18 `@react-three/fiber` / `drei useGLTF`（`6/6 PASS`, `11.7–190.4 ms`）双引擎零异常；`clip_lid_peek`（`0° -> 18.0°`）与 `clip_box_slide`（`0 -> +0.172 m`）零穿模；12 颗 `mesh_choco_01..12` 单颗居中升坛净空 **`40.2 mm`**，360° 零穿模、盒体压暗 **`45%`**、食物区蓝光溢出 **`0.0%`**。
4. **Gate 04 · 随行杯 A 方向光学与有界溢光纪律（PASS）**：随行杯锁定 `4800K` 自然窗景掠射高光（`natural-daylight-grazing-4800k.json`）+ `KHR_materials_clearcoat` 浮雕笔触，`exteriorScaleLinesForbidden: true` 且外壁假刻度节点 `= 0`；`SVFX_tumbler_rim_aura` 限额 `<= 18%` 舞台 / `<= 3%` 视口；巧礼盒锁定 `4000K` 纯暖聚光（`foodZoneBlueBleedPct === 0.0%`），外木盒缝光物理隔离于食物区；`Z0 / Z1 / Z2 / Z4` 及 `P-B / P-C` 均压制 `allowAura === false`。
5. **Gate 05 · 双同源 `S0` 冷图海报（PASS）**：`prod_scene_tumbler_v01_s0.webp`（`7,966 B`, `borderAlphaMax=0`, `pureBlackPct=0.0%`, `ΔE2000=0.1439`）与 `prod_scene_choco_v01_s0.webp`（`10,948 B`, `borderAlphaMax=0`, `pureBlackPct=0.0%`, `ΔE2000=0.0662`）全项优于 `<= 2.0` 红线。
6. **Gate 06 · 四站市场合规与高温季门控（PASS）**：`/en-us/` 与 `/en-gb/` 精确映射 `P5-02R` 无乳黑巧并在 5–9 月叠加热敏提示引导 `P3-06`；`/en-hk/` 映射本地礼盒 `P5-02`；`/en-ca/` 强制切入 `READ_ONLY_CRAFT_ARCHIVE`（`hideAllFoodButtons=true`, 实测食饮 CTA DOM 数 `= 0`）；随行杯 `P4-01` 四站全开且 `bridgeRoutineDraft('P4-01')` `0 ms` 同步写入 `localStorage['sv_routine_draft_v1']`。
7. **Gate 07 · `Z3` 三拍动态独白与 `Z1` 零动效物理隔离（PASS）**：常规三拍 `[0, 140, 280] ms` 全走安全 `textContent`；`prefers-reduced-motion` / `?sv_motion=off` / `P-C` 强制 `[0, 0, 0] ms` 直出；`Z1` 成交区 `transitionDuration === "0s"`, `animationName === "none"`，与 `Z3` 垂距 `20 px >= 16 px`；`/checkouts/*` 路由实测自动熔断 `checkout_z0_blocked`。
8. **Gate 08 · `SFX-3` 五故障回退与第 3 槽位接力（PASS）**：`F1–F5`（缺挂点、哈希错配、HTTP 404/503/坏 JSON、实测 `3002 ms` 真超时、`webglcontextlost`）`5/5` 静默回退 `r1 / s0_poster`，`uncaughtPageErrors === 0`；`ViewportFocusRelay` 已预注册 `scene_bundle_hero_r3`（`slotIndex=3`, `status=RESERVED_SLOT_3`, `autoDownload=false`），严守每屏 `Hot <= 3`、全站 `<= 4`。
9. **Gate 09 · 双端 CWV 与首屏零 3D 阻塞（PASS）**：Desktop `1440×900`（`CLS=0.000`, `LCP=76 ms`, `S0 active3DCanvases=0`）与 Mobile `375×812`（`CLS=0.000`, `LCP=100 ms`, `scrollWidth=375 px`, `S0 active3DCanvases=0`）全绿；SwiftShader 软渲染均值 `53.7 FPS` 已按 `17 §5 T05` 诚实披露，真机 iOS Safari / Android Chrome GPU 抽检列入上线前收口清单。
10. **Gate 10 · 全仓净度、单驱动纪律与禁区零触碰（PASS）**：`STRICT_HEX=1 check_gates.sh` `EXIT=0`；唯一主驱动 `sv-fx-model.js` v1.2.0（新建驱动 `= 0`，新增 JS+JSON `10.30 KB gz <= 14.00 KB gz`）；禁词、旧蜂蜜词、开发直链、外链 CDN、DOM 不安全拼接与 `_trial/` 残留全部归零；Checkout（`Z0`）与 `protected-data.json` 零触碰。

---

## 二、 放行裁决与排期衔接说明

裁定空间 1 · Wave 1B 模型侧（`ag/hero-r3-wave1B-v01`）**工程终审全绿通过（`L4_RESULT: PASS`）**，准予执行清场、`FINAL.md` 签发、R2 双前缀落桶与精确清缓存。已登记用户最新排期指令：**Wave 1B 第 3 款 Scene&Bundle 专属重度 `r3` 商品模型（`scene_bundle_hero_r3` / `RESERVED_SLOT_3`）暂挂起，待空间 1 · Wave 1C（6 款异形/加站器物立体收官）完成工程复核后再行推进。**

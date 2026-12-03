# L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md（Bundle 序列 B 源模型扩容与 P1+V1+P2 终态 L4 复核报告）

- **ITEM**: `model-ecosystem/bundle-L3r2-B`（`L3r2-B · L5@v03`）
- **REQUEST_CHAIN**:
  - `requests/P1/bundle-B-cold2d-realcard-mapping-p1` (`APPROVED`, CAP `2,240,000`, PR #102 @ `2249b72`, 实耗 `~1,790,000`)
  - `requests/V1/bundle-B-spatial-float-unified-authority-v1` (`APPROVED`, CAP `3,360,000`, PR #106 @ `8e7ce67`, 实耗 `~2,380,000`)
  - `requests/P2/bundle-B-multidim-interactive-float-p2` (`APPROVED`, CAP `3,360,000`, PR #107 @ `01dfa9f`, 实耗 `~2,640,000`)
- **COMBINED_QUOTA**: 实耗估算 `~6,810,000 CAP`（约 `1.62%` AB 共享周池）/ 核准非叠加总封顶 `8,960,000 CAP`（利用率 `76.0%`，节余 `24.0%`）
- **ARCHITECTURE_LOCK**: `SINGLE_UNIFIED_SOURCE_MODEL (Child_Tray_B) + 2D_PRECISION_MAPPING`（正式废除母/活跃子/沉睡子视觉三分化；`Bundle_MOTHER.glb` 维持 `732 B / 0 tris / 0 mats` §0 不可见根；三档 `permissionScope` 同形异权）
- **V1_ADOPTED_LAYOUT**: **`V1-Float-B`**（侧翼一体化悬浮抽屉，经用户 2026-12-04 确认采用；`V1-Float-A` 保留为 `layoutVariant: 'float_a'` 运行时可切参数）
- **MS_REGISTRY_MERGE**: 批准并同步将 `MS-BUNDLE-B-TRAY-01`（锚点 `SVFX_ms_dock` · `sv:bundle:cmd` 10 指令 · `sv:bundle:state_snapshot` · `llmCallsCount === 0`）合入 `design/smart-model/SMART_MODEL_REGISTRY.md`
- **REVIEW_PACK_SHA256**: `a02ee07016743bc7c5513d6bc2d90f8c4803239095b8569576925cac4708468e` (`bundle_B_P1_V1_P2_L4_review_pack.zip`)
- **TARGET_TREE_PATH**: `sv-models/生态业务模型/bundle/B/V1/L5@v03/正式交付/`（永久封存 `L5@v01` 与 `L5@v02` 不动）
- **USER_DECISION**: `APPROVED_BY: user`（2026-12-04 · 确认采用 `V1-Float-B`，放行主干晋升、清场与协议 11 三端正式交付）
- **REVIEWER**: Gemini
- **REVIEWED_AT**: 2026-12-04
- **L4_RESULT**: PASS

---

## 一、终审裁定与核心资产核定快照（4/4 四向哈希零偏差）

经独立脚本对 `bundle_B_P1_V1_P2_L4_review_pack.zip`（50 份实证与机读日志）及 Drive `P1V1P2_VP_TRIAL/` 完成全量交叉审计，以下 4 份新 `.glb` 在 `SHA256SUMS_P1_V1_P2.txt`、`MODEL_MANIFEST.json`、`bundle-tray-b.json` 与 `ms_bus_registry_draft.md` 四处 100% 逐字节一致，且全部通过原版 Gate A/B/C：

| 资产文件 | 档位 / 定位 | 面数 / 体积 / 材质 | SHA-256 | R2 规范对象键 (`https://assets.spacevanta.com/`) | Gate A / B / C |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Child_Tray_B.glb` | `LOD0` (`r2` 桌面共用) | `9,533 tris` / `436,964 B` / `11 mats` | `20a3ad113e9d833d1872565f35126d4ce53e7a5c2450f01f021ef5b6a5827e41` | `sv-model/assets/bundle/B/lod0/Child_Tray_B.glb` | `EXIT=0` / `0E·0W·0I·0H` / `56.5 ms` & R3F `198–219 ms` |
| `Child_Tray_B_lod1.glb` | `LOD1` (`r2` 移动 `T2-B`) | `1,678 tris` / `110,356 B` / `11 mats` | `8bbc601e173a96de0735d9a5c362abe68a86eaa6b19e5732597ffda8bb150735` | `sv-model/assets/bundle/B/lod1/Child_Tray_B_lod1.glb` | `EXIT=0` / `0E·0W·0I·0H` / `48.3 ms` & R3F `182–211 ms` |
| `Child_Tray_B_lod2.glb` | `LOD2` (`r1` 弱网降级) | `808 tris` / `49,360 B` / `10 mats` | `034c3cf5ccff6778c33c3681a11470955d9701c2f86c088fa721030a54785c1c` | `sv-model/assets/bundle/B/lod2/Child_Tray_B_lod2.glb` | `EXIT=0` / `0E·0W·0I·0H` / `43.5 ms` & R3F `187–209 ms` |
| `SV_MPROTO_BASE_tasting_sachet.glb` | Bay 6 `T3-A` (`r1`) | `600 tris` / `13,176 B` / `2 mats` | `f08a311b61f39e3b4b9017bb2105bd8f5df6f828e2dafbd83ed4f2f7252c3dbf` | `sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_tasting_sachet.glb` | `EXIT=0` / `0E·0W·0I·0H` / `usedGlb:true · minY:0` |

- **光学、交互与健壮性硬指标全绿**：
  - P1 4000K 无损 WebP 底座（`105.8 KB / 31.9 KB`，`borderAlphaMax = 0`）、同机位 `DeltaE2000 = 0.0501 / 0.4754 <= 2.0`、`W/C = 7.98–12.79 >= 2.51`、`pureBlackPct = 0.00%`、`food_zone_blue_bleed = 0.00%`、S0 `0 WebGL / 0 GLB / CLS = 0`、6 槽双端 `>= 44×44 px` + `3×2` 键盘通过、`home-core-showcase.patch` 补齐 6 槽。
  - V1 废除双重 `Open Bay`（`slotTruthListCount === 1`）、三档 `permissionScope` 全 PASS、`V1-Float-B` Desktop 3D 面积 `42.3%`（vs `23.7%`）、无横滚、指针行程 `605 px`（vs `1,340 px`）胜出。
  - P2 单驱动 `SVBundleUnifiedDriver` 收口（`Active WebGL <= 1`）、`bundle-tray-b.json`（`sha256: 5c7ff117…`，0 裸 Hex）全外置；5 轮 S5 `dispose()` 活体几何 `[54,54,54,54,54]` 漂移 `0`；Y 轴桌面悬停 `10°` 让位、落槽 `minY=0`、拔出抬升 `22 mm` 前倾 `11°–12.8°`；移动 `scrollWidth = 375`、`INP 17.9 / 142.5 ms <= 200 ms` + 横划快换（纵滑 0 误触）+ `vibrate(8)`；球面 `12 px` 死区 + 俯仰 `[-18°, +58°]` + 热点防穿模自动开合盖 + `What Arrives CLS=0`；加购 `0.1 ms` 异步 + 三连点仅派发 1 次（Z1 零动效）+ 三段封箱 `440.5 ms <= 480 ms`（`maxOvershootDeg = 0.0`）；`sv:bundle:cmd` 10/10 验绿（`llmCallsCount === 0`）；`?sv_motion=off` `0 ms`；9/9 故障静默退 `r1/2D`（`pageErrors = 0`）。

---

## 二、主干晋升必带 3 项微校准（随协议 11 清场同步闭环）

1. **`single_pool` 跳转补齐 `/{market}/` 市场前缀**：跨页 `handoffUrl` 统一经 `SpaceVanta.market.buildPath('pages/bundles')`（兜底 `/en-hk/pages/bundles?...`），严防多市场跳丢前缀。
2. **Mobile `V1-Float-B` 刻字槽按需展开**：`Pool 5` 48h 激光刻字槽改为仅当草稿含 Pool 5 单品或激活 Pool 5 标签时展开，释放 `375×812` `62vh` 抽屉首屏 SKU 可见高度。
3. **清单元数据、驱动哈希与 R2 同键覆盖对齐**：修正 P1 三份 `MODEL_MANIFEST.json` 中 `"request"` 路径笔误（去多余 `VP/`，翻为 `in_repo: true`、`status: "IN_MAIN_REGISTERED"`）；将新版 `SV_MPROTO_BASE_tasting_sachet.glb` 合并登记入 `mproto-base/MODEL_MANIFEST.json` 并覆盖 R2 原 Wave 1A 同键；同步刷新 `sv-driver-hub.js` `trayLodSha256` 常量，杜绝上线触发 `sha256_mismatch` 降级。

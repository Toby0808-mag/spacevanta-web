# FINAL 三端正式交付单 · 3D 商品专项 P1 + P2（Tumbler `P4-01` & Choco `P5-02R`）

ITEM: model-product/hero-r3-wave1B/P2
TREE_PATH: sv-models/商品模型/hero-r3-wave1B/X/P2/L5@v02/正式交付/
SCOPE: assets/3d/products/sku_oil_coffee_tumbler/
SCOPE: assets/3d/products/sku_choco_gift_box/
SCOPE: assets/3d/products/bundle_B_mproto/
SCOPE: web/public/sv-driver/
L4_REF: design/model-product/hero-r3-wave1B/P2/L4/L4_REVIEW_scene_hero_tumbler_choco_p1p2_FINAL.md
DRIVE_SYNCED: yes
INCREMENT_ZIP: chat_increment_scene_hero_tumbler_choco_p1p2.zip
INCREMENT_SHA256: dee74b480c95630bc965e6aedbdad99f4a4d13d2a954c0c3af90add72cb539bb

## 1. 终审与治理链（均已合入 `main`）
- **设计复核与终态放行**：PR #103（`design/scene-hero-tumbler-choco-p1p2-reviews`）+ PR #109（`design/scene-hero-tumbler-choco-p1p2-l4-pass` → `L4_RESULT: PASS`）。
- **用户采用签批与台账实结**：PR #104（`gov/scene-hero-tumbler-choco-p1p2-approvals` → `quota/LEDGER.md` 实结 `2,050,000 + 1,120,000 = 3,170,000` token / `~0.75%`，远低于 `4,480,000` CAP 非叠加总封顶）。
- **先清后交**：VP 沙箱 PR #105（`ag-u/scene-hero-tumbler-choco-p1p2-vp`）已全量清除 `_trial/` 目录并关闭；仓库全树零 `_trial/`、零旧快照 `l4_review_pack_2.zip`、零散装 2K 源 PNG（2K 源 PNG 仅存 Drive `1hMjfA5uGFrLH-wWczW2ZvSPyFb4OSl__`）。

## 2. 锁定终态资产哈希（8 文件 / 6 唯一哈希）
| 生产目录文件 | 字节数 | SHA-256（唯一终态锁定） | Drive ID |
| :--- | ---: | :--- | :--- |
| `assets/3d/products/sku_oil_coffee_tumbler/prod_scene_tumbler_v01.glb` | `6,425,304` | `70f8561b7985f84951e655a5d3946df7f8ac36dca544aafa399cb411dbc2a6ed` | `14ZcadDSYQiQAh4GGBUXuDMg-3k0j7RR4` |
| `assets/3d/products/sku_oil_coffee_tumbler/prod_scene_tumbler_v01_lod1.glb` | `738,092` | `45369d2bc2658dc049d53050846dfe493c8f4080b1fd87a73bfdcf5b231c013d` | `1Ip41HzVPz5pJ-D0VMKD4FLEVBX1DVm_N` |
| `assets/3d/products/sku_oil_coffee_tumbler/prod_scene_tumbler_v01_lod2.glb` | `154,212` | `d57be8534355cfaeb71f68e82c2e9ac70e175737260c2e8bd476293cddc4918c` | `1TWFN1ugxF3Ee7LT0Buky8FHw0FC2IGMY` |
| `assets/3d/products/bundle_B_mproto/SV_MPROTO_P4_01_lod2.glb` | `154,212` | `d57be8534355cfaeb71f68e82c2e9ac70e175737260c2e8bd476293cddc4918c` | `1MCaptmEii_G0481FclXWKUuNlHG60QKP` |
| `assets/3d/products/sku_choco_gift_box/prod_scene_choco_v01.glb` | `4,731,224` | `9a37fb2b5b384c4d7c1b1bf949c96368170358b1d28ada162b8c9436bdfd7c55` | `1IwNpfO-evxlZ17AbKQMTCSYA36mB1XyL` |
| `assets/3d/products/sku_choco_gift_box/prod_scene_choco_v01_lod1.glb` | `597,916` | `1830c21a4b3ed78dc5da5eff9121708bb656628c9f3a17c02445d51a8ff5aa9d` | `1plvexGYrSRVWREv8NfpEXSspEwOG0jWC` |
| `assets/3d/products/sku_choco_gift_box/prod_scene_choco_v01_lod2.glb` | `111,100` | `f8021131f90030c10c99a26ec415de2c96abc41065fab24e8d904d9d5234ec10` | `1TgvqVboZ1tSXyCO6n1U_jzaji4k7Cbz6` |
| `assets/3d/products/bundle_B_mproto/SV_MPROTO_P5_02R_lod2.glb` | `111,100` | `f8021131f90030c10c99a26ec415de2c96abc41065fab24e8d904d9d5234ec10` | `1gprkYPhAY7jz1jB5yoFYNrSogVcS0x1V` |

## 3. 共享驱动增量防回退核查
- `web/public/sv-driver/sv-driver-hub.js`：增量合入 P2 4100K 悬浮透传与 `notranslate`，完整保留 `autoBaseUrl` 中的 `'tasting_sachet'`。
- `web/public/sv-driver/sv-glb-stage.js` + 重编 `sv-glb-stage.bundle.js`：增量合入 P2 六面暖白 4100K PMREM IBL + 双侧补光/轮廓光与 `envRT.dispose()`，完整保留 `AUTO_FORMS` 与名牌中的 `'tasting_sachet'`。
- `web/public/sv-driver/SVDriver.js`：增量合入 P2 临界阻尼 `playClip`（`<= 420ms` / `0.000°` 超调 / `0ms` 减动效直切）与 `toneMappingExposure = 0.96`，并已将 `attachTumblerRaycast` 中遗留的 `SVDriver.dispatchEvent(...)` 修正为 `SVDriver.dispatch(...)`。
- `web/public/sv-driver/sv-driver-studio.js` & `web/public/sv-driver/fx/model/sv-fx-model.js`（`v1.3.1` · `lift_off_tiandigai` 41.0 mm 净空）+ 3 份 SFX-3 Profile / 3 份 Preset / `REGISTRY.json` 全部增量合入，零破坏 `bundle-tray-b` 与 `mto-stage-v1c`。

## 4. 三端交付与 Cloudflare R2 三路键名同步
- **Google Drive 正式交付目录**（`sv-models/商品模型/hero-r3-wave1B/X/P2/L5@v02/正式交付/`）：Folder ID `1CurGZJJyLYEn2ZS94ar4ooIpijHQ2qiZ`
  - 对话增量包 `chat_increment_scene_hero_tumbler_choco_p1p2.zip`（`dee74b48...`）：`1DhVSYOpW9elF4tdJkSc0TKnjMmygoVsu`
  - R2 三路键名全量同步包 `r2_upload_scene_hero_tumbler_choco_p1p2.zip`（16 条三路键 + `r2_sync_p1p2.sh` + `R2_PURGE_URLS_p1p2.txt` + `SHA256SUMS.txt`，`80ccce4e...`）：`1KhOpDxb7aQCAy90mFLlH3haqsL6TaBxv`
  - R2 清除清单 `R2_PURGE_URLS_p1p2.txt`：`15Qx35UXMcCA-fQBkUYZJ4dnNxv3Qspri`
  - 散装 2K 源 PNG（仅 Drive）：`1hMjfA5uGFrLH-wWczW2ZvSPyFb4OSl__`

# 正式批复提交三端交付指令书：MTO 生态业务模型（定型代号 `L3r2-A` · `ag/mto-A-L5v02`）

- **签发日期**：2026-12-02
- **定型基准代号**：**`L3r2-A`**（生态业务模型 `KIND: M-E` · 呈现精度档 `L3 r2` · 序列 `A` · `L5@v02`）
- **前置通过依据**：`L4_REVIEW_mto_L3r2_A_L5v02_FINAL.md`（`L4_RESULT: PASS`）及 `main@4e12481` 已合入的全套用户 `.approval.md`（含 `PROJECT / V1 / P1 / P2 / CFOPS`）
- **执行目标**：按协议 `11_交付与对接协议_三端_v2.0.md` §4–§6 完成 `L3r2-A` 清单档位归正、与 `ag/bundle-B-L5v02` 共享全局驱动层无损变基并流、清场、`FINAL.md` 签发及三端同步封盘。

---

## 一、 三端交付前必做归正、并流与清场步骤（严格按序执行）

### Step 1 · 设计侧 L4 通过件前置落库（满足 CI `delivery_final.py check`）
- 将本次签发的 `L4_REVIEW_mto_L3r2_A_L5v02_FINAL.md` 通过 `design/` 分支原字未改同步落入以下双路径并合入 `base`（`ag/*` 分支严禁触碰 `design/*`）：
  1. `sv-models/生态业务模型/mto/A/V1/L4/对齐事项/L4_REVIEW_mto_L3r2_A_L5v02_FINAL.md`
  2. `design/model-ecosystem/mto/A/L4/L4_REVIEW_mto_L3r2_A_L5v02_FINAL.md`

### Step 2 · `L3r2-A` 清单档位标签归正（零改 `.glb` 本体二进制）
- 对齐定型代号 **`L3r2-A`** 与协议 `17 §2 r-2`（全站重度 `r3` 仅授 2 款商品模型），将 `assets/3d/ecosystem/mto/MODEL_MANIFEST.json`、`assets/3d/products/mto/MODEL_MANIFEST.json` 及 `web/public/sv-driver/fx/REGISTRY.json` 中 MTO `v02` 主模型的 `r_tier` 统一归正为 `"r2"`（`_lod1` 为 `"r2"`，`_lod2`、`SV_MOTHER_MTO_v01` 与 `SV_MTO_PROXY_PEDESTAL` 为 `"r1"`），保持 20 个 `.glb` 字节与 `SHA-256` 原封不动，复跑 `python3 scripts/model_gate.py` 确保 `EXIT=0`。

### Step 3 · 与 `ag/bundle-B-L5v02` 共享全局层四项无损并流（严禁直接覆盖）
在 `ag/bundle-B-L5v02` 先行合入 `main` 后，`ag/mto-A-L5v02` 必须变基（rebase）执行以下 4 处共享层无损融合：
1. **`CatalogFeedAdapter` 双池合流**：合并 `web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js` 与 `schema.v1.json`，使单一 `SpaceVanta.catalog` 实例同时完整服务 `catalog-bundle-seed.v1.json`（含动态盲插、`/en-ca/` 与高温季门控）与 `catalog-mto-seed.v1.json`（含三级换槽与美区反倾销改路由）。
2. **`SFX-3` 运行时与注册表归一（严守零平行驱动纪律）**：在 `web/public/sv-driver/fx/REGISTRY.json` 同时保留 `svfx-bundle-tray-b` 与 `svfx-mto-stage-v1c`；将 Bundle 的 `sv-fx-model.js` 与 MTO 的 `sv-sfx3-runtime.js` 整合为**唯一主运行时模块**（另一文件名仅保留零重复逻辑的导出转发壳，杜绝两套平行 `SFX-3` 引擎）。
3. **`sv-glb-stage.bundle.js` 合流重编**：合并 `sv-glb-stage.js` 与 `sv-driver-hub.js` 后，必须重新运行 `esbuild` 编译生成合一版 `web/public/sv-driver/sv-glb-stage.bundle.js`，并快速复验 Bundle 动态贴图入槽与 MTO 首槽 3 枚 `44px` 热点投射双双无损。
4. **链接表与多语言 Schema 并集**：无损合并 `links/LINKS.md`（同步标定 `L3r2-B` 与 `L3r2-A`）及 `8` 份 `web/i18n/*.schema.json`（同时保留 C2 六项软特效开关与 `mto_slot_1..4_sku` 词条）。

### Step 4 · `SCOPE` 清场、R2 双前缀交付与配额实结（协议 `11 §4.4` & `15`）
- 删除本分支 `SCOPE` 内全部 `_trial/`、验证模拟服务器脚本与临时文件；永久保留封存 `v01` 资产、`L5@v01` 与本版 `L5@v02` 手册。
- 随三端交付附上 `r2_upload_mto_A_L5v02_sv-model.zip`（同时含规范键 `sv-model/{assets,product}/mto/*` 与兼容根映射键 `{assets,product}/mto/*`），供上传 `sv-models` 桶并按已批准的 `mto-r2-prefix-cache-v02` 验证双前缀缓存 `CF-Cache-Status: HIT`。
- 据实回写 `requests/PROJECT/mto-A-L5v02-v01.actual.md`（`ESTIMATED_PCT: 2.40`）与 `quota/LEDGER.md`（归 `AB` 共享池与独立 `F` 池，不叠加已吸收的 `V1/P1/P2`），在 `delivery/ag-mto-A-L5v02/MANIFEST.md` 记录 `GEMINI_DRIVE_UPLOAD: TIMEOUT_FILES`。

### Step 5 · 签发 `delivery/ag-mto-A-L5v02/FINAL.md` 与三端打包命令
在清场及合流重编校验全绿后，按以下固定字段写入 `delivery/ag-mto-A-L5v02/FINAL.md`：

    ITEM: model-ecosystem/mto-L3r2-A
    TREE_PATH: sv-models/生态业务模型/mto/A/V1/L5@v02/正式交付/
    SCOPE: assets/3d/ecosystem/mto/
    SCOPE: assets/3d/products/mto/
    SCOPE: web/public/sv-model/mto/
    SCOPE: web/public/sv-mto-studio/
    SCOPE: web/sections/sv-mto-studio/
    L4_REF: design/model-ecosystem/mto/A/L4/L4_REVIEW_mto_L3r2_A_L5v02_FINAL.md
    DRIVE_SYNCED: yes
    DRIVE_PACK_ZIP: drivepack_mto_L3r2_A_L5v02.zip
    INCREMENT_ZIP: chat_increment_mto_L3r2_A_L5v02.zip
    INCREMENT_SHA256: <运行 delivery_final.py pack 后填入实算 64 位 SHA-256>

依次执行三端打包与终检命令：
1. 生成 Google Drive 归档包：`python3 scripts/delivery_final.py drivepack HEAD sv-models/生态业务模型/mto/A/V1 drivepack_mto_L3r2_A_L5v02.zip`
2. 生成对话框代码增量包：`python3 scripts/delivery_final.py pack <base> HEAD chat_increment_mto_L3r2_A_L5v02.zip --strip web/ --kind chat`
3. 终态总闸校验：`STRICT_HEX=1 bash scripts/check_gates.sh <base> HEAD ag/mto-A-L5v02` 与 `python3 scripts/delivery_final.py check <base> HEAD ag/mto-A-L5v02`，全绿后提交最终合入并交用户做手机真机（iOS Safari / Android Chrome）触控抽检。

---

## 二、 本分支封板边界与下游转交声明
- `ag/mto-A-L5v02` 完成上述并流与三端交付后，**MTO 生态母模型（`L3r2-A`）在本模型迭代分支正式封板止盈**。
- 下游 **`workers/catalog`（商品池 Worker）+ 机制 Worker 正式开发** 与 **空间 1（门面 `r3` 商品模型 `SFX-3` 解耦及高频场景单品 `M-P` 精雕）** 已切分至各自独立专项分支开展，不在本分支继续展开。
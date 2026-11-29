# MTO 全生态变体决胜与三层闸实测总报告（`L5@v02` · B0 vs MV-01 / MV-02 / TV-01）

- **锚定手稿：** `sv-model/mto/L5/v02/L5_mto_ecosystem_v02_手册.md`（`L5@v02`）
- **分支与隔离区：** `ag-u/mto-vp-L5v02` → `u-runs/ag/VP/`（试验件均在 `_trial/`，零触碰主干 `web/`、`assets/`、`public/sv-bundle/`）
- **实机验证环境：** Chrome + SwiftShader WebGL2（`deviceScaleFactor: 2` HiDPI `1440×900` & `375×812`）+ `three.js GLTFLoader` + `useGLTF`

---

## 一、B0 vs MV-01 / MV-02 / TV-01 论证与 L4 九维横向评分表

| 维度 | B0（`L5@v01` 基线） | MV-01（工艺精雕 + 真 LOD + `#EDF3EC`） | MV-02（临界阻尼 + 材质减负 `≤12` 槽） | TV-01（模版固定变体） | 胜出 / 采纳建议 |
|---|---|---|---|---|---|
| **D-01 品牌识别与叙事** | 4.5 (GREEN) | **4.9 (GREEN)**（倒角槽位与精密领环强化「暖纸之上一条冷色接缝」） | 4.7 (GREEN) | **4.9 (GREEN)**（品牌词 `translate="no" notranslate` 全覆盖） | **MV-01 + TV-01** |
| **D-02 色彩与对比度** | 4.6 (GREEN，`#E8F4F0`) | **5.0 (GREEN)**（回暖 `#EDF3EC` `H=111.4°`，`13.89:1` AAA / `5.12:1` AA） | 4.7 (GREEN) | **5.0 (GREEN)**（同载 `#EDF3EC`） | **MV-01 + TV-01** |
| **D-03 3D 质感与光影** | 4.3 (GREEN) | **4.9 (GREEN)**（`pureBlackPct = 0.00%`，200% 近景无平直锯齿） | 4.7 (GREEN) | 4.6 (GREEN) | **MV-01** |
| **D-04 交互与动效手感** | 4.5 (GREEN) | 4.6 (GREEN) | **5.0 (GREEN)**（临界阻尼 `ζ=1.0` 零过冲，C1 严格卡限） | 4.7 (GREEN) | **MV-02** |
| **D-05 季节/可配置扩展** | 4.5 (AMBER 豁免) | 4.7 (GREEN) | 4.7 (GREEN) | **4.8 (GREEN)** | **TV-01** |
| **D-06 性能与显存预算** | 4.6 (GREEN) | 4.7 (GREEN，真 LOD 递减) | **5.0 (GREEN)**（4 材质槽 `≪ 12`，`V-P6` 漂移 `0`） | 4.8 (GREEN) | **MV-02** |
| **D-07 降级与健壮性** | 4.8 (GREEN) | 4.8 (GREEN) | **5.0 (GREEN)**（`sv-driver` 3s 超时静默回退） | 4.8 (GREEN) | **MV-02** |
| **D-08 双端渠道适配** | 4.7 (GREEN) | 4.7 (GREEN) | 4.7 (GREEN) | **5.0 (GREEN)**（375px `≤2` 行 + D1 + Desktop 3 行 SEO） | **TV-01** |
| **D-09 顺序（Trust→Motivate→Remember）** | 5.0 (GREEN) | 5.0 (GREEN) | 5.0 (GREEN) | **5.0 (GREEN)**（`CLS=0`、`scrollY=0` 原位确认） | **全员 GREEN** |
| **总分（满分 45）** | **41.5** | **43.3** | **43.5** | **43.7** | **建议融合采纳：MV-01 几何/LOD/`#EDF3EC` + MV-02 临界阻尼/材质减负 + TV-01 模版微排版** |

---

## 二、同机位 `100% / 200%`、`375px` 与 `clip_submit_in_place_ack` 实机对比图索引

所有截图均于 `deviceScaleFactor: 2`（HiDPI 2x）下采集自 `u-runs/ag/VP/evidence_screenshots/`：
- **B0 基线**：`B0_1440_100pct.png`、`B0_1440_200pct.png`、`B0_375_mobile.png`、`B0_submit_in_place_ack.png`（`rgb(232, 244, 240)`，`scrollY = 0`）
- **MV-01**：`MV01_1440_100pct.png`、`MV01_1440_200pct.png`、`MV01_375_mobile.png`、`MV01_submit_in_place_ack.png`（`rgb(237, 243, 236)` `#EDF3EC`，`scrollY = 0`）
- **MV-02**：`MV02_1440_100pct.png`、`MV02_1440_200pct.png`、`MV02_375_mobile.png`、`MV02_submit_in_place_ack.png`
- **TV-01**：`TV01_1440_100pct.png`、`TV01_1440_200pct.png`、`TV01_375_mobile.png`、`TV01_submit_in_place_ack.png`（`rgb(237, 243, 236)` `#EDF3EC`，`scrollY = 0`）

---

## 三、三层技术闸（A/B/C）实载汇总（共 34 份 `.glb`：`MV-01` 25 份 + `MV-02` 9 份）

- **闸 A（`scripts/model_gate.py` 规则）**：**34/34 PASS**（全数 `≤ 90MB`、`in_repo: true`、`MODEL_MANIFEST.json` SHA-256 与字节数 100% 吻合、`key` 全部落 `https://assets.spacevanta.com/m/mto/...`，零 `r2.dev`）。
- **闸 B（glTF 2.0 二进制结构与包围盒）**：**34/34 PASS**（`asset.version = 2.0`、零外部 URI、`LOD0 > LOD1 > LOD2` 严格递减、`SV_MOTHER_MTO_v01` 保持 `0 tris / 0 mats`）。
- **闸 C（Chrome WebGL2 `three.js GLTFLoader` + `useGLTF` 双引擎实载）**：**34/34 PASS**，`pureBlackPct = 0.00%`（完整逐文件明细见 `GATE_C_RESULTS.json` 及各变体 `REPORT.md`）。

---

## 四、已放行 `mto-status` 后端拆分校验记录（`ag/mto-status-L5v02` · Draft PR #11）

- **放行范围**：`workers/mto-status/` + `contracts/mto.md` 状态处理段（`mto-model` 严守 `DEFERRED: mto-model-worker`，`workers/mto/` 变更 = `0`）。
- **单测实测（`node --test workers/mto-status/test/mto-status.test.mjs`）**：**4/4 PASS · 0 FAIL**（`T-01` 审批前零价格泄露；`T-02` Max 1 Revision 第 2 次 `409 REVISION_LIMIT_REACHED` 且旧 Magic Link 立即作废；`T-03` 72h Quote TTL 超时 `410 QUOTE_EXPIRED`、有效期内解锁送达市场本地币种 `GBP 151.80` / 结算 `HKD`；`T-04` Stripe 不支持币种 `422 MARKET_CURRENCY_UNSUPPORTED` 禁上线禁替代）。
- **安全红线**：`protected-data.json` 与 `checkout*` 零触碰、零 KV 五禁写入、零 PII、零非默认 CF/KV 配置。

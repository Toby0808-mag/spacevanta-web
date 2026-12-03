# RUN_V1 · Bundle 序列 B（L3r2-B · L5@v02+）空间升维悬浮态、同形异权与紧凑布局对比跑测

- **REQUEST_ID:** `bundle-B-spatial-float-unified-authority-v1`
- **BRANCH:** `ag-u/bundle-B-spatial-float-unified-authority-v1`（基于 P1 PR #102 叠栈）
- **SANDBOX:** `u-runs/ag/VP/V1/bundle-B-spatial-float-unified-authority-v1/_trial/`
- **APPROVAL:** `requests/V1/bundle-B-spatial-float-unified-authority-v1.approval.md`（`APPROVED_BY: user`，2026-12-03）
- **REQUEST_SHA256 (body / full):** `192751e2020f39495a726ad0638a6c25cb7f941b023c3271cfad015edfaf4b27` / `c464df4b…`
- **CAP 封顶 / 口径:** `3,360,000 CAP`（AB 共享池非叠加列支；未触碰主干、L5@v01/v02、原 `.request.md`、`checkout*`、`protected-data.json`、线上 `workers/`）
- **决胜定型结论（进入 P2 默认形态）：** **`V1-Float-B（侧翼一体化悬浮抽屉）` 胜出（4:3）**；`V1-Float-A（底轨紧凑悬浮坞）` 保留为 `layoutVariant: 'float_a'` 零重编译实时可切换参数，L4 终审时用户可一键翻盘。

---

## 1. 同形异权与去重单真源实现

- **唯一源模型共享**：首页融合态（`single_pool`）、独立页（`cross_pool_plus_scene`）与未来智能模型嵌入态（`ms_embedded`）100% 共用 P1 升级版 `Child_Tray_B`（桌面 `LOD0` / 移动 `LOD1`）、统一 `tray_view` 相机、`4100K` 三点暖棚光影与 `S0 -> S1 (<=80ms scale 1.02 + 2px 蓝缝) -> S2 (240ms 同机位升维) -> S3 -> S4 (120ms Esc 归位归焦)` 悬浮壳层（`_trial/shell/sv-bundle-float-shell.{js,css}` + `_trial/shell/sv-bundle-stage-v1.mjs`）。
- **彻底废除重复 Open Bay 列表**：全局仅保留单一真源 6 槽视图 `[data-sv-slot-ssot="1"]`（实测 `slotTruthListCount === 1`，双重 Open Bay 归零）。
- **三档 `permissionScope` 实测**（`_trial/gates/v1_comparison_report.json`）：

| `permissionScope` | 实测权限边界与关键验证 | 结果 |
|---|---|---|
| `single_pool` | 仅开放 1 个指定主池（`poolTabs=1`、隐藏忌口/跨池/Scene 入口）；无损带参跳转独立页（`handoffUrl` 完整序列化 `bays=P1-01,P1-02,P1-03,P1-04,P1-05R,&source=home-core-showcase&scope=cross_pool_plus_scene&layout=float_b` + `localStorage sv_routine_draft_v1` Zero Reset） | **PASS** |
| `cross_pool_plus_scene` | 全可见池开放 + 跨池上限 `2/2` 强制拦截（尝试第 3 件跨池返回 `cross_pool_limit` 与提示条）+ Scene 标杆单品 `P4-01` & `P5-02R` 实机 GLB 经 `bayAutoMountAdapter` 直装（`fitsEnvelope=true`、`finalMinYMm=0.0000`）+ 4 忌口胶囊冲突检测（4 项冲突 → 一键同池平替归 `0`）+ Pool 5 48h 激光刻字（`A. CHEN`） | **PASS** |
| `ms_embedded` | 非模态内联挂载（`aria-modal="false"`、`position: relative`）、隐藏选品器与结账按钮，仅保留 3D 检视与 G-0 只读质检条（`llmCallsCount === 0`、`Active WebGL === 1`） | **PASS** |

- **合规底线实测**：`/en-ca/` 隔离食饮（仅输出 `pool_4`、`pool_5`，0 食饮槽）、5–9 月热敏替换 `P3-03 -> P3-06`、空 Handle 安全置灰结账按钮（`ctaDisabled=true`）、Z1 按钮与数字 `100%` 零动效（`transitionDuration=0s`）、`innerHTML = 0`、`STRICT_HEX = 1`（CSS 0 hex）、写死价格 `0`、品牌词 `translate="no" class="notranslate"`。

---

## 2. `V1-Float-A` vs `V1-Float-B` 同机位双端量化对比表

同机位（`tray_view`）、同 6 槽实机草稿（`P1-01, P1-02, P1-03, P4-01, P5-02R, T3-A`）、真 3D 实模加载（`_trial/gates/v1_comparison_report.json`）：

| 评测指标 | `V1-Float-A`（底轨紧凑悬浮坞）Desktop `1280×800` | `V1-Float-B`（侧翼一体化悬浮抽屉）Desktop `1280×800` | Mobile `375×812`（双方案统一移动构型） |
|---|---:|---:|---:|
| **3D 托盘无遮挡面积占比** | 23.7%（620×392 px） | **42.3%**（760×570 px，+78% 视野） | 31.0%（上 `38vh` 粘性托盘） |
| **无需滚动同屏完整可见 SKU 卡数** | **5 张**（单行横轨） | 4 张（2×2 纵排，无横向滚条） | 下 `62vh` 磁吸抽屉（可切 `76vh`） |
| **选品器是否需横向滚动** | 是（`true`） | **否（`false`）** | **否（`false`）** |
| **Bay 03 → SKU → Z1 加购指针总行程** | 1,340 px | **605 px**（缩短 54.9%） | 428–429 px |
| **Z1 零动效结账 CTA 首屏 100% 可见** | 是 | 是 | 是 |
| **单一真源槽位视图（零重复 Open Bay）** | `1`（0 重复） | `1`（0 重复） | `1`（0 重复） |
| **横向溢出检查（`scrollWidth`）** | `1280` | `1280` | **`375 === 375`** |
| **最小槽位触控目标** | `>= 44 px` | `>= 44 px` | `>= 44 px` |
| **光学 `W/C` (>=2.51) / `pureBlackPct`** | `25.23 / 0.00%` | `15.04 / 0.00%` | `11.44–11.90 / 0.00%` |
| **`S0 -> S3 -> S4` 生命周期 & WebGL** | `S0: 0 WebGL / 0 GLB / CLS=0`；`S3: 1`；`S4: 0 + 归焦` | 同左 | 同左 |
| **量化加权得分** | 3 分 | **4 分（胜出 · P2 默认形态）** | 平手（同构移动体验） |

**决胜理由**：`V1-Float-B` 在 Desktop `1280×800` 下将 3D 托盘可视面积拉大至 `42.3%`（几乎是底轨方案的 1.8 倍），消除选品区横向滚动条，并将核心配置-结账鼠标行程从 `1,340 px` 压缩至 `605 px`（-54.9%）；同时 `V1-Float-A` 作为受控参数 `layoutVariant: 'float_a'` 完整保留，供用户在 L4 终审自由覆写。

---

## 3. 视觉对比证据（`_trial/evidence/`）

- `v1_compare_desktop_A_vs_B.png` — Desktop `1280×800` 同机位 `Float-A`（左）vs `Float-B`（右）并排实测对比
- `v1_compare_mobile_A_vs_B.png` — Mobile `375×812`（`38vh` 粘性托盘 + `62vh` 磁吸抽屉）双方案并排实测对比
- `v1_scope_single_pool.png` — 首页融合态 `single_pool` 权限实测（单池 + 无损跳独立页按钮）
- `v1_scope_ms_embedded.png` — 未来智能模型嵌入式 `ms_embedded` 非模态只读实测

---

## 4. 失败与调试诚实记录

1. **初跑发现三项真实问题并当轮修复**：
   - `Float-A` 桌面 CSS Grid 首版未显式绑定列轨道导致 `panelMain` 被挤入右栏 268px；显式分配 `grid-column: 1 / 2` 与独立右栏 Z1 后恢复完整横轨底坞。
   - 移动端首版 topbar 折行遮挡盖顶且 `Float-A` 抽屉底栏透明透字；收敛为 40px 单行顶栏 + 不透明 Z1 固底栏后彻底消除重叠。
   - `bayAutoMountAdapter` 初版返回值包含 `THREE.Group`（循环引用）导致报告序列化报错；剥离 `wrapper` 仅保留纯数值包络报告解决。
   - S0 冷态首跑因 chip 异步填字出现 `CLS = 0.0127`；预占 `.sv-vf-cold-card__head/foot` 高度与同步预填文案后实测 `CLS = 0`。
2. **移动端单屏 SKU 可见数说明**：Mobile `375×812` 在 Pool 5 刻字槽展开（5 个控制区块并存）时，默认 `62vh` 抽屉内首屏完整展示顶部 3×2 槽位真源、忌口/池/Scene 胶囊与 48h 刻字框，SKU 卡需轻滑抽屉或点击顶部句柄切换 `76vh` 展开态查看（在 `v1_compare_mobile_A_vs_B.png` 中如实可见）。

# VP_REPORT · bundle-child-u1-rerun-v01（P1 + V1 + 细节雕刻）

- **REQUEST**：`requests/P1/bundle-child-u1-rerun-v01.request.md`。Drive 原件逐字落库，文件 sha256 为 `89164ff6…6835`。申请内声明的 `SHA256: 038366641a7d…cbef` 原样保留，与原件不一致，见 §7。
- **APPROVAL**：用户文字批准，2026-11-30，`APPROVED_BY: user`。已由 gov 分支转录。
- **BASE**：D8 12 槽 `Child_Tray`（U1-bundle-R1 · L5@v02 · L3 r2）＋ `SV_CHILD_COLD_P2_v01`。
- **SCOPE**：仅 `u-runs/ag/VP/P1/bundle-child-u1-rerun-v01/`。未原地覆盖 main 或 `L5/v02/`，未改 `.request.md`。
- **STATUS**：`VP_DONE_AWAITING_REVIEW`。采用须经用户批准；批准后才进入协议 11「先清后交」。
- **ENV**：渲染环境为 Headless Chrome ＋ **SwiftShader 软件光栅**，云 VM 没有物理 GPU。所以 DPR 2/3 只是像素密度验证，**不代表真机 GPU**，真机验证待用户设备或 TRACK 交 Cursor。

## 1. 产物
| 类别 | 文件 |
|---|---|
| 模型 | `models/Child_Tray_VP01.glb`（lod0）、`_lod1.glb`、`_lod2.glb`、`MODEL_MANIFEST.json`（拟定键 `sv-model/assets/bundle/_candidates/VP/…`，未上传 R2，禁 r2.dev） |
| 雕刻节点与配色参数 | `models/build_report.json` |
| P1 热点精修 | `p1/hotspot_p1.js`：只调参并做运行时命中盒，不新增热点、不改 GLB |
| Cold P2 | `cold_p2/SV_CHILD_COLD_P2_01..06_VP01.webp`，RGBA 透明底，已去白边；`s0_zero_webgl_test.html` |
| 同机位对比 | `compare/compare_<view>_{100,200,300}pct.png`（4 个机位 × 3 档 DPR）、`compare_cold_p2_on_rail_{100,200}pct.png` |
| 数据 | `report/analysis.json`、`render_run.json`、`s0_cold_p2_check.json`、`s0_cold_p2_*.png` |
| 三层闸 | `gates/gate_a_model_gate.txt`、`gate_b_gltf_validator.json`、`gate_c_dual_engine.json` |

## 2. 实测：面数、体积、材质
| 指标 | D8 基线 | VP01 | 闸门 |
|---|---|---|---|
| 三角面（lod0） | 1,560 | **1,848**（+288，全部来自雕刻） | — |
| 体积 lod0 / lod1 / lod2 | 108,804 / 101,636 / 101,636 B | **128,228 / 115,096 / 115,096 B** | 单 `.glb` ≤ 300MB ✅ |
| 材质槽 | 12 | **12**（雕刻全部复用现有槽） | ≤ 12 ✅ |
| Mesh 数 / draw calls（含阴影 pass） | 27 / 53–55 | 32 / 见 render_run.json | — |
| Bundle_MOTHER | 0 三角 / 0 材质，`anchor_A/B/C` | **未触碰**（main 仍是 0 mesh / 0 材质 / 4 节点） | 冻结 ✅ |

## 3. 细节雕刻节点
所有节点都带 `extras.sculpt = true`，并标注了 VP id。

| 节点 | 父级 | 材质 | 条数 | 三角面 | 说明 |
|---|---|---|---|---|---|
| `sculpt_chamfer45_tray` | Child_Tray | mat_metal_pewter | 4 | 48 | 托盘外沿 45° 倒角高光棱，宽 2.8mm；四角留斜接间隙，防止穿插 |
| `sculpt_chamfer45_lid` | lidPivot | mat_metal_pewter | 4 | 48 | 盒盖外沿 45° 倒角，跟随开合 |
| `sculpt_waist_seam_groove` | Child_Tray | mat_metal_recess | 4 | 48 | 腰线槽：y = 18mm、高 1.6mm、外凸 0.5mm，四角连续 |
| `sculpt_waist_seam_aura` | Child_Tray | mat_e0_seam_aura_locked | 4 | 48 | 深金属父级叠 seam-aura 发丝线，0.3mm |
| `sculpt_sv_fold_ridge_layer` | svLogoGroup | mat_metal_pewter | 8 | 96 | 4 条接缝两侧的折峰高光，平行于接缝芯（偏转角 0 / 70.69 / 4.42 / 22.94°）；所有 y ≥ 0，保持无底座 |

> 修订记录：首版另有 `sculpt_sv_fold_rim_layer`（78×72mm 矩形底缘框）。自检对比图发现它读起来像一块外来方框（SV 外形不是矩形），而且折峰高光与接缝垂直，因此删除底缘框、把高光改为平行，并重跑全部渲染和三层闸。

- lod1 和 lod2 只含前 4 个节点，lod2 与 D8 一样和 lod1 相同。
- **已知小瑕疵**：100% 近景下倒角四角能看到细小的斜接三角缝。原因是斜接留隙，没有交叉穿插。如需完全闭合，可在采用前补一个角块。

## 4. V1 配色（bundle_mto：α 0.16 · β 0.42 · δ 0）
- **五阶金属**：保持色相不变（δ = 0），只调明度，粗糙度改为单调递减。

| 阶 | sRGB 前 → 后 | 粗糙度 前 → 后 | ΔE2000 |
|---|---|---|---|
| recess | rgb(31, 34, 42) → rgb(24, 26, 33) | 0.44 → 0.54 | 2.55 |
| gunmetal | rgb(49, 53, 64) → rgb(49, 53, 64) | 0.43 → 0.45 | 0.0 |
| slate | rgb(90, 96, 110) → rgb(90, 97, 111) | 0.34 → 0.37 | 0.59 |
| steel | rgb(139, 146, 158) → rgb(139, 146, 158) | 0.35 → 0.3 | 0.0 |
| pewter | rgb(183, 188, 196) → rgb(184, 189, 197) | 0.34 → 0.25 | 0.26 |

- **相邻阶 L\* 步距**：`[8.94, 18.49, 19.67, 15.73]` → `[12.85, 18.82, 19.34, 16.10]`。最暗两阶的间隔由 8.94 拉开到 12.85，L\* 与粗糙度都单调。✅
- **暖纸双阶**：E0 颜色锁定不变（paper #FBF7F0 / paper-subtle #F3EFE8），只拉开粗糙度：墙 0.88 → 0.76，底 0.92 → 0.94。
- **接缝光**：β = 0.42，e2 发光 = 0.42 × 基色，在 0.3–0.5 区间内。seam-aura 的 E0 发光未改动。
- **对比度**：seam-aura 叠在 gunmetal 上为 **11.72:1**，叠在 recess 上为 16.61:1。✅
- **metalRampGuard**：本次未引入 CSS 渐变。pewter 与 #DBD9DA 的 ΔE 为 8.3；渲染帧中两色 2px 内相邻像素为 0。✅
- **W/C**：在含纸色舞台的完整帧上测，tray_view 为 **5.20**（D8 5.15），bay_grid 为 **3.68**（D8 3.40），要求 ≥ 1.60 ✅。若只算模型本体（去掉背景）是 0.75，作为参考数据记录，与 VERIFY 2.64 的口径不同。
- **组件零裸 hex**：`hotspot_p1.js` 中 0 个 hex，测试页只用 rgb()。

## 5. P1 热点（不新增体系）
- 热点组仍只有 `HS_BAY_GRID` 和 `HS_SV_CREST`，从真实 `motherRig.js` 读取；4 条 C1 动效未改动。
- `bay_1..6` 命中盒每侧加 4mm 余量。在 bay_grid 机位实测，6 格屏幕尺寸都 **≥ 44px**，射线命中都正确：
  - 桌面 800×600：最小 273×226 px
  - 移动 375×812：最小 286×234 px。这里是投影尺寸，部分格位超出画面。
- **键盘**：3×2 方向键环绕，以及 Home/End。路径 `bay_2, bay_3, bay_1, bay_4, bay_6, bay_6, bay_1` 符合预期 ✅
- **防穿模**：闭盖 0° 或微开 12° 时触发 `HS_BAY_GRID` 会自动开到 72°；`HS_SV_CREST` 不触发开盖 ✅
- **按压反馈**：抬升 1.2mm，按下 120ms / 松开 160ms，`reduced-motion` 下为 0；焦点环用 `--sv-seam-aura` 令牌。
- **英文提示**：`Tap a bay to add, swap or remove · Arrow keys to move, Enter to select`；品牌词 SpaceVanta 不翻译。

## 6. Cold P2（同源 · 0 WebGL）
- 6 张图都由 `Child_Tray_VP01.glb` 离线渲染：90° 正交俯视、隐藏盒盖、第 N 格放商品，灯光与 3D 场景同一套。
- **去白边**：透明底，四周边框 alpha 最大值为 0；半透明边缘做了 defringe；外环 3px 高光被压到外沿钢色。边缘近白像素占比：v01 方案为 17.7%，现在为 **0%**。
- **色差**：同源区域 ΔE2000 = 0；WebP 编码 ΔE2000 为 0.26–0.34，≤ 2 ✅
- **体积**：每张 3.4–4.6 KB。v01 PNG 为 19.7–32.8 KB。
- **S0 实测**：375×812@3x 和 1440×900@2x 下，canvas = 0、`getContext` 调用 = 0、无横向滚动、6 张图全部解码、无 undefined 和残缺分隔符 ✅

## 7. 三层闸与红线
- **Gate A**：`model_gate.py` 真实脚本跑镜像树 → `OK: model-gate passed`，EXIT=0 ✅
- **Gate B**：glTF-Validator 2.0.0-dev.3.10，3 个文件，**0 Errors / 0 Warnings** ✅
- **Gate C**：两个引擎都通过 ✅
  - `three r187 GLTFLoader` 和 `R3F useGLTF (three 181)`：3/3 加载成功。
  - 404 / 损坏文件 / 503 / >3s 超时四种情况都回退到 poster，没有白屏。
- **市场与语言**：默认市场 HK（`web/theme.config.json` 为 `"sv_default_market": "hk"`），文案为英文 ✅
- **其他红线**：本分支对 `checkout*` 改动 0 处；未动 KV / Worker / `protected-data.json`；未使用 r2.dev ✅
- **流程阻断（需用户处理）**：
  1. 库内还没有 Gemini 复核 `requests/P1/bundle-child-u1-rerun-v01.review.md`。`request_check.py` 规定：没有复核不得批准，而且 main 里要先有批准才能合入 VP 运行目录。
  2. 申请里声明的 SHA256 和 Drive 原件实测值不一致。

## 8. 额度
- CAP 为 150,000。本轮施工估算约 110,000 token，未超 CAP；这是对话上下文估算，没有平台计量。
- 运行记录：`ROUND|VP01|2026-11-30|OK|~110000`

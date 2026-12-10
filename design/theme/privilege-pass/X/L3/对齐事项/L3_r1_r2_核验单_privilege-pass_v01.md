# L3 `r1 / r2` 档位实测与门禁自检核验单（`sv-theme/privilege-pass` · v01）

- **模版节点**：`sv-theme/privilege-pass`（路由：`/{market}/pages/privilege`）
- **锁定方案**：`L2 C-02 · Split Passbook Vault + Bento Mechanism Deck`
- **DNA 授权档位**：`home_scene_season` 高档（`0 WebGL / 0 GLB`，零模型周池占用）
- **Shopline OS 3.0 实机目录对齐**：
  - `web/sections/sv-privilege-pass/sv-privilege-pass.html`
  - `web/public/sv-privilege-pass/sv-privilege-pass.{css,js}`
  - `web/i18n/{en,zh-CN}.{json,schema.json}`
- **核验日期**：`2026-12-03`

---

## 一、 高 DNA 定量配平与门禁核验结果

| 核验维度 | 协议红线标准 | L3 实测锁定量 | 判定 |
| :--- | :--- | :--- | :--- |
| Desktop 金属占比 (`alpha`) | 高档 `<= 35.0%` | `28.0%`（主舞台五阶拉丝枪灰，亮银严控末 `18%`） | **PASS** |
| Mobile 375px 金属占比 (`alpha`) | 低半档建议 `<= 22.0%` | `19.5%`（纵向压缩票根，零横向滚动） | **PASS** |
| 暖冷面积比 (`W / C`) | `>= 1.60` | `2.21`（大背景 `var(--sv-paper)` 占 `>= 66%`） | **PASS** |
| 主/辅蓝缝占比 (`beta`) | 主 1 + 辅 2，光晕 `<= 3.0%` | `beta = 0.46`（主票根撕裂线 `2px seam + 1px aura` + 2 处辅缝，光晕 `2.1%`） | **PASS** |
| 食物试吃内窗蓝光污染 | `0.0%` | `0.0%`（纯 `4000–4200K` `var(--sv-paper)` 标本窗） | **PASS** |
| `:root` 外裸 Hex (`bareHex`) | `0` | `0`（全量 `var(--sv-*)` 语义令牌） | **PASS** |
| `innerHTML` / DOM 注入 | `0` | `0`（纯 `createElement` + `textContent` + `replaceChildren`） | **PASS** |
| 3D / 外链 CDN 依赖 | `0 WebGL / 0 GLB / 0 CDN` | `0 WebGL / 0 GLB / 0 CDN` | **PASS** |
| 锁词保护 (`notranslate`) | `Space Vanta / Privilege / Bundle / MTO / Scene` | 静态与动态渲染全量自动包裹 `translate="no" class="notranslate"` | **PASS** |
| 商业与主体合规红线 | 唯一主体广东空间跨境；`Sold by = 0`；禁 `Space Express`；零制造/禁限品 | 全部断言 `0` 违规命中 | **PASS** |

---

## 二、 `r1` 基线 vs `r2` 层次动效对比核验（协议 `03 v2.0`）

| 维度 | `r1` 静态可用基线 (`P-C` / `prefers-reduced-motion` / `?sv_motion=off`) | `r2` 高质感层次态 (`P-A / P-B` · `ZONE: Z3 × INTENSITY: I3`) |
| :--- | :--- | :--- |
| 首屏通行证主舞台 | 静态五阶枪灰双栏票根 + 蓝缝中轴，`0ms` 直出，信息 100% 完整 | 轻量 CSS 各向异性金属拉丝微反射层 + 票根蓝缝绘入（仅动 `transform` / `opacity`，`<= 420ms`） |
| `Z1` 按钮与所有数字 | **强制 `0ms` 零动效**（席位数、门槛金额、阶梯百分比即时刷新） | **强制 `0ms` 零动效**（严守 `03 v2.0 2-d / 2-e`） |
| `CLS` 与主线程预算 | `CLS = 0.000`；额外 JS `0 KB` | `CLS = 0.000`；仅 CSS 伪元素 + 轻量状态绑定，LCP 增量 `0ms <= 100ms` |
| 季节皮肤旁路 (`?sv_season=off`) | 支持一键旁路，退回常驻枪灰暖纸态 | 支持一键旁路，零布局抖动 |

---

## 三、 四市场 × 三源机制 × 双刺测试矩阵

| 测试场景 | 触发方式（L3 离线预演 HTML） | 预期行为与实测结果 | 判定 |
| :--- | :--- | :--- | :--- |
| Guest vs Member 双态切换 | 顶栏切换 `Guest (Only Preview)` ↔ `Member (Active)` | Guest 全透明展示实物/检定编号但锁定 CTA 为 `Only Preview · Register Free to Claim Seat`；Member 即刻解锁 `3/3` 席位、Bay 6 预装与流水账本 | **PASS** |
| 四市场本币与海空单/双轨 | 切换 `/en-us/` USD、`/en-gb/` GBP、`/en-ca/` CAD、`/en-hk/` HKD | US 渲染 `Sea ($55->$45)` + `Air ($130->$109)` 双轨 + Level 2 `$0` 快线升级；GB 渲染 Air 单轨 + `£135` 免关税护栏；HK 渲染近程单轨 | **PASS** |
| CA 非食饮门控 (`edible=0`) | 切换 `/en-ca/ CAD (Non-Food)` | 顶部弹出 `CA Phase-1 Gate: edible=0` 提示，PM-01 自动屏蔽食饮试吃，切换为 3 款 Pool 4/5 非食饮器物小样 | **PASS** |
| `5+1` 删品 `<5` 自动剥离降档 | 点击 `Remove 1 Paid Item (Test <5 Strip)` | 付费件数从 `5` 降至 `4` 时，Bay 6 免费试吃立即自动剥离、选品按钮锁定、阶梯从 `10%` 降回 `8%` | **PASS** |
| 新裂变热插拔 (`PM-03B`) | 点击 `+ Hot-Plug PM-03b` / 开关 `PM-02 ON/OFF` | 动态增删机制卡时 Bento Grid 自动收拢/扩展（1/2/3/4 张卡均零空洞，`CLS = 0.000`），无需改写任何 HTML 模版 | **PASS** |
| Spike 1: Worker 超时回退 | 点击 `Spike 1: Worker Timeout` | 模拟 `workers/promotion > 3000ms` 超时，优雅降级为非阻塞静态 Charter，控制台 `0 Error`，不阻塞 Bundle/Cart | **PASS** |
| Spike 2: 空 Handle 安全态 | 点击 `Spike 2: Empty Handle` | 所有待同步商品按钮安全置灰为 `Preview Only · Handle Syncing`，不报 404 或白屏 | **PASS** |

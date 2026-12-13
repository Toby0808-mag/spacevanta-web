# L1 测试任务单：`sv-theme/privilege-pass`（Privilege 机制驱动型高 DNA 独立页 · v01）

- **签发日期**：2026-12-03
- **标准交付树路径（对齐 `11 v2.0 §2`）**：`sv-theme/privilege-pass/X/X/L1/对齐事项/L1_测试任务单_privilege-pass_v01.md`（仓内镜像：`design/theme/privilege-pass/L1/L1_测试任务单_privilege-pass_v01.md`）
- **目标路由**：`/{market}/pages/privilege`（统一收口原挂起的 `/pages/privilege-bonus` 与 `route.privilege_join / route.privilege_policy`，内置 `#tasting-pool`、`#freight-levels`、`#privilege-rules` 深链锚点）
- **对象与目标精度档（对齐 `17 v1.0 §1–§2`）**：`KIND: W` ｜ 目标档位 **`r2`**（含 `SFX-2 / SFX-4` 高定层次微交互，无强制重 3D 负担：`0 WebGL / 0 GLB`；完整降级链 `r2 -> r1 -> 纯静态 HTML 规则清单`）
- **后端唯一数据真源**：直连已开放 `workers/promotion`（v02：`GET /privilege/hub`、`POST /privilege/preselect`、`POST /privilege/freight-eval`），严禁前端写死任何机制门槛、金额、折扣率或固定商品池。

---

## 一、 核心架构使命：「机制驱动渲染器（Mechanism Slot Renderer）」杜绝反复改版

独立页严禁把具体营销文案与数字写死在 HTML 结构中，采用 **「高 DNA 通行证母壳 + 三源原语插槽动态映射」** 架构：
1. **顶部母壳 · `Passbook Vault Hero`（固定结构 · 双态切换）**：
   - **未注册访客（`PREVIEW_GUEST`）**：拉丝枪灰实体感通行证票根呈现 `PREVIEW EDITION` 与 3 枚待激活虚线章槽；清晰传达「免费创建账户即刻解锁 `5+1` 试吃 3 席 + 海/空免运降槛 + 快线优先排序（差价由 SV 承担）」；主 CTA 为 `Create Free Account to Unlock Passbook`（点击前自动将当前 `sv_routine_draft_v1` 草稿固化落盘并附带 `return_url=/{market}/pages/privilege`），辅以 `Sign In`。
   - **已注册会员（`MEMBER_ACTIVE`）**：通过 Shopline 原生顾客 HMAC 签名验真，实时展示会员通行证周期（`Cycle #1`）、可用试吃席位 `X / 3`、当前货运特权等级（`Level 1` / `Level 2 Auto-Express`）与实付检定印章数。
2. **中部核心 · `Dynamic Mechanism Deck`（按接口 `mechanisms[]` 自动拼装，后台增删裂变零改模板）**：
   - **插槽卡型 A（映射 `PM-01_SLOT_BOOST` · 5+1 试吃橱窗）**：在 4000–4200K 纯暖纸标本窗内展示当期合规试吃小样（原厂实袋 + 东莞仓英文/双语覆标 + CNAS/PONY 报告号）；未注册锁死 **`Only Preview`** 徽章；已注册开放 **`Select for Bay 6 ->`**（一键预装入跨页草稿第 6 格并导流 `/bundles` 或 `/routines`，直观标示“满 5 件正装 + 此 `$0` 试吃 = 整箱直享 6 件档 `10%` 折扣”）。
   - **插槽卡型 B（映射 `PM-02_FREIGHT_TIER` · 跨境货运 Level 1 & Level 2 仪表台）**：
     - **Level 1 视图（免运降槛双轨刻度）**：并列呈现 **`Sea DDP Lane`（免海运折前门槛立减对比）** 与 **`Air DDP Lane`（免空运折前门槛立减对比）** 精密刻度尺（复用 `SFX-2-FSP` 缝线推进语义；无海运分线的站点如英站自动单轨展开 `Air`，零空位孤点）；
     - **Level 2 视图（快线自动排序徽章舱）**：显性呈现 **`Auto Express Queue · Extra Cost Covered by Space Vanta ($0)`**——说明凡目标路线具备快线通道，达标订单自动排入优先快线发运，快线额外费用由 SV 全额承担（无快线路线如实标注走常规最优 DDP 通道）。
   - **插槽卡型 C（映射 `PM-03_STAMP_RESERVE` · 实付集章续席与微缓冲锁席台）**：展示 `3` 枚鼠尾草暖绿检定印章槽（集满 3 枚实付章自动续发下一轮 3 席试吃与快线席）及当季小批量非食饮现货优先锁席状态（严格零制造/零工厂排产表述）。
3. **底部收口 · `Verified Ledger & Fair-Use Charter`（`D-09 Remember`）**：
   - 已登录会员额外展示个人核销历史与“尝鲜同款一键加购正装”；
   - 全员展示原生 `<details>/<summary>` 透明规则（实付才扣次、车内不足 5 件自动回退、取消全额退单返还席位、零年费零隐形扣款）+ `FAQPage` JSON-LD + 唯一运营主体（**广东空间跨境电商物流有限公司**）合规收口。

---

## 二、 L1 九项冻结清单（`FREEZE` · 含高 DNA 权重定量护栏）

| 冻结项 | 本页锁定标准（`sv-theme/privilege-pass`） |
| :--- | :--- |
| **1. 授权 DNA 强度档** | **`home_scene_season`（高强度档）** —— 浅层品牌核心通行证金库（`ZONE: Z3`），非深层结账页。 |
| **2. 金属占比（$lpha$）** | **Desktop `1440px`：`28%`（档内受控区间 `24%–32% <= 35%`）**；**Mobile `375px`：降半档 `18%–22%`**（首屏通行证主卡与 Level 2 快线票根采用五阶拉丝枪灰 `var(--sv-gunmetal)` -> 末 `18%` `var(--sv-silver)`，严守 `metalRampGuard`）。 |
| **3. 暖冷平衡（$W / C$）** | 页面大底锁死 `E0` `var(--sv-paper)` 与 `var(--sv-paper-subtle)`（占 `>= 68%`），冷相面积 `<= 2.2% <= 8%`，**实算暖冷比目标 $W / C = 2.18 \ge 1.60$**。 |
| **4. 接缝（$eta$）与对比度** | **$eta = 0.46$**（同屏 1 处主接缝：通行证票根中轴 `2px var(--sv-seam) + 1px var(--sv-seam-aura)` 合成对比度 `11.72:1` AAA；2 处辅接缝：激活机制卡顶缘与 Sea/Air 双轨刻度）；所有小字规则链接强制 `var(--sv-ink) + 下划线`（`14.66:1` AAA，禁 seam 蓝作小字正文）；合格章与 SV 承担徽章用 `var(--sv-sage-tint)`（`13.89:1` AAA）。 |
| **5. 食物零蓝光保护** | `PM-01` 试吃品实拍与覆标图强制置于纯暖纸标本内框（4000–4200K，`food_zone_blue_bleed = 0.0%`）。 |
| **6. 季节皮肤范围（`E2`）** | 允许替换 `--sv-seam / --sv-accent / --sv-season-icon` 并联动 `PM-03` 季节非食饮锁席提示；`?sv_season=off` 一键关闭恢复常态。 |
| **7. 软特效分级与 `C11` 层次手法** | 归属 **`ZONE: Z3 × INTENSITY: I3`**（`P-A` 高配开启；`P-B -> r2`；`P-C / ?sv_motion=off -> r1` `0ms` 直切）：<br>- **C11 层次手法**：① 五阶拉丝金属各向异性光泽层与票根切角微景深；② 通行证封印缝线 `seam-in` 绘入（`<= 420ms`）；③ Sea/Air 免运门槛刻度 `SFX-2-FSP` 单次缝光扫过（`<= 600ms`）；<br>- **红线**：注册/预选主按钮与一切门槛金额/折扣数字严格遵守 `2-d / 2-e`（**数字零滚动闪烁、按钮零延迟阻塞，`CLS = 0.000`**）。 |
| **8. 市场、语言与锁词** | 默认市场 `hk`（`HKD`），严格由 URL `/{market}/` 驱动本币展示（`USD / GBP / CAD / HKD`）；全流文案与 Schema 统一 English；`SpaceVanta`、`Space Vanta`、`Privilege`、`Bundle`、`MTO`、`Scene` 全量包裹 `translate="no" class="notranslate"`。 |
| **9. 关联旧模版必答裁决** | ① 首页 `home-privilege-faq (L5@v01)`：**继续沿用（Retain）**，邮箱留资后引导跳入本独立页激活席位；<br>② 旧占位路由 `/pages/privilege-bonus`：**收编合并（Consolidate -> `/{market}/pages/privilege`）**；<br>③ 早期签到/转盘抽奖残余概念：**彻底淘汰（Retire）**。 |

---

## 三、 `r1 / r2` 可验证通过口径（对齐 `17 v1.0 §2` 规则 `r-1`）

| 档位 | 可验证通过硬指标 |
| :--- | :--- |
| **`r1` 基础可用态** | `0 WebGL / 0 GLB`；无特效或 `?sv_motion=off` 下，Guest `Only Preview` 与 Member 席位账本、三大源机制卡片（`5+1` 试吃、`Level 1 Sea/Air` 降槛 + `Level 2` 快线 SV 承担、`3` 章续席）、`<details>` 规则与唯一运营主体披露 100% 完整可读可点；Desktop `1440px` 与 Mobile `375px` `scrollWidth === 375px` 零横滚、`CLS = 0.000`、`:root` 外 `bareHex = 0`、`innerHTML = 0`。 |
| **`r2` 高 DNA 交互态** | 金属占比 Desktop `24%–32%` / Mobile `18%–22%`、$W/C \ge 1.60$；票根 `seam-in` 封印线、拉丝枪灰层次光感与 `SFX-2-FSP` Sea/Air 门槛轨迹在 `P-A` 下帧率 `>= 55 fps`、LCP 增量 `<= 100ms`、单长任务 `<= 50ms`；点击 `Select for Bay 6` `INP <= 200ms` 写入 `sv_routine_draft_v1` 并弹全局单例 `C4 WhisperToast`；Worker `>3000ms` 超时静默折叠动态数字槽保留静态机制说明，零孤点 `· ·`、零白屏。 |

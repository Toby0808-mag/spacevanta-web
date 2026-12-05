# 施工派单启动指令 · `sv-theme/privilege-pass`（`L5@v01` · 可直接发给 Antigravity）

```markdown
【sv-theme/privilege-pass（/{market}/pages/privilege）L5@v01 正式施工派单 · KIND: W】

本独立页 L3 交互预演已获用户确认通过，L4 九维设计复核全绿（DESIGN_L4_RESULT: PASS_FOR_L5_SIGN_OFF），不可变 L5@v01 施工对齐手册已正式签发。网页模版（KIND: W）不占 AB 模型池与 F 软特效池，请按以下次序推进：

1. 前置文档入 Base（解锁 CI）：
   - 先建独立 `design/privilege-pass-v01-docs` 分支，将 `privilege_pass_L3_L4_L5v01_full_pack.zip` 内的 `sv-theme/privilege-pass/X/X/{L3,L4,L5@v01}/` 及 `design/theme/privilege-pass/` 原字未改落盘（核对 `SHA256SUMS.txt`）并同步 Google Drive，合入 `main`。

2. 独立页施工分支（`ag/theme-privilege-pass-v01`）：
   - 唯一权威依据：`sv-theme/privilege-pass/X/X/L5@v01/正式交付/L5_privilege-pass_v01_手册.md`
   - 实机落位目录（Shopline OS 3.0）：
     - `web/sections/sv-privilege-pass/sv-privilege-pass.html`
     - `web/public/sv-privilege-pass/sv-privilege-pass.{css,js}`
     - `web/i18n/{en,zh-CN}.{json,schema.json}`
     - `web/templates/page.privilege.json`
   - 核心锁定项（不可偏离）：
     - 高 DNA 护栏：`C-02` Split Passbook Vault + Bento Mechanism Deck，Desktop `alpha = 28.0% <= 35%`、Mobile 375px `19.5%`、`W/C = 2.21 >= 1.60`、`0 WebGL / 0 GLB`、食物试吃内窗 `0.0%` 蓝光。
     - 纯净度：`:root` 外 `bareHex = 0`（`STRICT_HEX=1`）、零 DOM 字符串注入、外链 CDN `= 0`、`Z1` 按钮与数字 `0ms` 零动效、品牌锁词（`Space Vanta / Privilege / Bundle / MTO / Scene`）全量自动包裹 `translate="no" class="notranslate"`。
     - 三源机制与四市场：完整支持 Guest `Only Preview` / Member Active、US 海空双轨 + GB `£135` 护栏 + CA `edible=0` 非食饮门控 + HK 近程单轨、D1 裂变热插拔（`1/2/3/4+` 卡零改码自适应、`CLS = 0`）、双刺降级（Worker `> 3000ms` 静态 Charter 回退 & 空 Handle 置灰）。
     - 商业与禁区红线：唯一运营主体锁死「广东空间跨境电商物流有限公司」（香港实体仅作 Stripe 收款）；零触碰 `checkout*` 与 `protected-data.json`；KV 五禁（席位/印章/金额/幂等全落 D1）。

3. 与后端三 Worker 的双线协同：
   - 本前端独立页可在 `workers/promotion (v02)` 尚未落生产前直接按 `L-B (DEFERRED)` 兼容回退态独立施工并通过本地 Mock 验收；
   - 待用户落 `gov/` 批准票后，同步在 `ag/worker-promotion-privilege-v02` 与 `catalog` / `bundle (v02)` 完成 `T07` 本地隔离沙盒联调，再将该前端连接状态切换为 `LINKED`。

4. 验收提报：
   - 完工后执行 `STRICT_HEX=1 check_gates.sh`、四市场与双刺 Playwright 实测及双端 CWV 检测，提报 `verify/ag/VERIFY_privilege_pass_v01.md` 交 Gemini 签发工程终态 `L4_RESULT: PASS`。
```

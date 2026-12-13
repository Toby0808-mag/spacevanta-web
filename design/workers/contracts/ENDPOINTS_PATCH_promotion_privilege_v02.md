# 公共端点契约、品牌锁词与连接台账补丁：`workers/promotion` (`Privilege` v02) & `/{market}/pages/privilege`

---

## 一、 `design/BRAND_TERMS.json` 品牌与业务专有名词锁词增补（对齐 `10 §5`）

确认将 **`Privilege`** 正式锁定为 `promotion` 服务的唯一对外业务名：
- 新增受保护不翻译词条：`Privilege`（与 `SpaceVanta`、`Space Vanta`、`Bundle`、`MTO`、`Scene` 同级）；
- 全站任何语言模板、导航、徽章、SEO 与回执中出现时，强制包裹 `<span translate="no" class="notranslate">Privilege</span>`；
- 全站履约文案严守前序 `P0-B D-01` 禁词纪律：严禁把未独立承运的 `Space Express` 写成现网外部物流商（统一使用 `Consolidated DDP Parcel` / `Express DDP Lane`，首页底部生态规划条保持 `Planned` 不动）。

---

## 二、 `contracts/ENDPOINTS.md` 升级章节（Service: `promotion`）

- **主题端点配置键**：`sv_endpoint_promotion`（现网已开放 `https://space-vanta-promotion.huzetao.workers.dev`）
- **新增正式端点**：
  1. `GET /privilege/hub?market={market}&season={auto|off}`
     - Headers（已登录可选）：`X-SV-Customer-Id`, `X-SV-Customer-Email`, `X-SV-Customer-Ts`, `X-SV-Customer-Sig`
     - Response 顶层契约：
       ```json
       {
         "ok": true,
         "market": "us",
         "currency": "USD",
         "authMode": "PREVIEW_GUEST | MEMBER_ACTIVE",
         "passbook": {
           "cycle": 1,
           "tastingSeatsRemaining": 3,
           "tastingSeatsTotal": 3,
           "freightLevel": "L2_AUTO_EXPRESS | L1_THRESHOLD_RELIEF | GUEST_PREVIEW",
           "expressPassesRemaining": 1,
           "stampsVerified": 0,
           "stampsTargetForRenewal": 3
         },
         "mechanisms": [
           { "programId": "pm01_5plus1_tasting", "primitive": "PM_01_SLOT_BOOST", "...": "..." },
           { "programId": "pm02_freight_levels", "primitive": "PM_02_FREIGHT_TIER", "level1": {"sea": {}, "air": {}}, "level2": {"autoExpress": {}} },
           { "programId": "pm03_stamp_renewal", "primitive": "PM_03_STAMP_RESERVE", "...": "..." }
         ],
         "ledgerHistory": [],
         "fairUseFaq": []
       }
       ```
  2. `POST /privilege/preselect` -> 签发预选试吃或快线软凭证 `_sv_priv_token`。
  3. `POST /privilege/freight-eval` -> 输出访客门槛 vs 会员 `Level 1 (Sea/Air)` 有效免运门槛及 `Level 2` 快线 SV 兜底状态。
  4. `POST /api/promotion/proxy/earn/checkin` -> 保留现网首页 `home-privilege-faq` 邮箱留资兼容。
  5. 内部 Service Binding 专用（公网 `403`）：`GET /internal/privilege/seat`、`POST /internal/privilege/validate-bundle`。

---

## 三、 `links/LINKS.md` 路由与服务关联校准

- 独立页正式落位后，将原挂起的 `bundle-pg-privilege-bonus` 与 `pf-pg-routes (route.privilege_join / route.privilege_policy)` 统一收敛指向规范路由 **`/{market}/pages/privilege`**（页内锚点 `#tasting-pool`、`#freight-levels`、`#privilege-rules`）。
- 新增登记：`LINK|priv-wk-promo|worker|promotion|LINKED|-|驱动 /pages/privilege 三源机制卡片、席位账本与双阶货运评估`、`LINK|priv-wk-catalog|worker|catalog|LINKED/DEFERRED|-|经 promotion Service Binding 拉取合规试吃池实物与覆标图`、`LINK|priv-wk-shipping|worker|shipping-intelligence|LINKED|-|只读读取基础 Sea/Air 免运门槛与快线可用性`。

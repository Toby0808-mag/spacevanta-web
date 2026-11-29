# VERIFY_hero-bridge_v03.md（Antigravity 自验报告 · L5@v03 基准线 + AMBER-01 Playwright 实测补齐）

> **模块：** `hero-bridge` ｜ **手稿版本：** `L5@v03` ｜ **基准线合入：** PR #6（`e30b6c8`）｜ **AMBER-01 补证分支：** `ag/hero-bridge-L5v03-amber01`
> **协议依据：** 总协议 v3.0（00）· Antigravity 工程施工协议 v3.0（04）· 施工记录协议 v2.0（09）· 全局协议 v2.0（10）
> **硬门槛状态：**
> - ✅ **AMBER-01（Playwright Chromium 无头实测 1440×900 & 375×812）：** 全部实测 PASS（见下方实测数值）。
> - ✅ **HYGIENE-01（进程单重命名）：** Drive `PROGRESS_hero-bridge_L5v02.md` 已重命名为 `PROGRESS_hero-bridge_L5v03.md`。
> - ✅ **AMBER-02（Shopline OS 3.0 后台实机验证）：** 已在 Shopline OS 3.0 实机通过（用户截屏 `截屏2026-11-29_10.25.47.png` / `10.26.08.png` 确认：零 Sline 编译报错、Band A/B/C 与 SEO 渲染正常、Pin 1 实机绑定 Shopline 商品并展示 `$68.00` 与 `View Product`、61 项英文 `{{#schema}}` 正常保存预览）。

---

## 一、资产预算自检（L5@v03 §6 · 0 Hot / 0 GLB / 5 组 2D）

| 资产 ID | 落点 | 实测体积 | 预算上限 | 结论 |
|---|---|---|---|---|
| `SV_HB_PLANB_STILL_v02` | `web/public/hero-bridge/planb-still-4x3.webp` / `16x10.webp` | 4,044 B / 2,952 B | ≤140 KB | ✅ PASS |
| `SV_HB_MACRO_LOOP_v02` | `web/public/hero-bridge/macro-poster.webp`（短片通过 schema 注入） | 4,602 B | 静帧 ≤70 KB / 短片 ≤1.2 MB | ✅ PASS |
| `SV_HB_STORAGE_STILL_v02` | `web/public/hero-bridge/storage-still.webp` | 3,050 B | ≤90 KB（零人物/人脸） | ✅ PASS |
| `SV_HB_CERT_THUMB_v02` | `web/public/hero-bridge/cert-thumb.webp` / `cert-preview.webp` | 2,236 B / 5,184 B | ≤45 KB / ≤180 KB | ✅ PASS |
| `SV_HB_FILM_POSTER_v02` | `web/public/hero-bridge/film-poster.webp`（片源 0 预加载） | 2,444 B | ≤60 KB | ✅ PASS |
| 3D / Hot 预算 | Chromium 1440×900 实测 `document.querySelectorAll('canvas').length` | `0` | `0` | ✅ PASS |

---

## 二、L5@v03 验收清单逐条核验（V-01..V-13 · 含 AMBER-01 Chromium 实测证据）

| 条款 | 判定 | 实测证据 / 说明 |
|---|---|---|
| **V-01（结构与心智）** | ✅ PASS（实测） | 1440×900 与 375×812 截图目视确认 Band A + Band B 三联实证 + Band C 齐备；0 私有 `#mobileBar`；`pageerror = []` |
| **V-02（Plan B 3 锚点）** | ✅ PASS（Playwright 实测） | Pin 1 / 2 / 3 依次点击均展开轻信息泡（`open: true`，缺价 `priceHidden: true`），按 `Esc` 关闭后 `document.activeElement` 精确归位至 `data-sv-pin="1"/"2"/"3"` |
| **V-03（DQ 7 态与超时）** | ✅ PASS（Playwright 实测） | 默认与 `?sv_kv=off` 实测 `trustHidden: true`、`currencyHidden: true`、`fulfillmentHidden: true`，零 `· ·` / 零 `{{...}}`，主次 CTA 存活 |
| **V-04（幂等锁）** | ✅ PASS（Playwright 实测） | 2500ms 内主 CTA 连续 3 次点击：`hero_bridge.anchor_handoff` 仅触发 `1` 次（已修复原双重冒泡），`.sv-hb-toast` 可见（`toastVisible: true`） |
| **V-05（全局 Portal 与焦点）** | ✅ PASS（Playwright 实测） | 点击 `[data-sv-cert-open]`：全局 `.sv-root-portal` 直挂 `document.body`（`mountedOnBody: true`），`data-open="true"`，`data-sv-state="cert_preview"`；按 `Esc` 后 `data-open="false"`、槽位 `hidden` 且 `document.activeElement === certOpenBtn`（`focusBack: true`） |
| **V-06（D-08b · 375px 快流量）** | ✅ PASS（Playwright 实测） | `375×812` 实测：`scrollWidth === 375`（`0px` 横滚）、Band A `height=472px / bottom=488px`（严格 ≤812px 一屏）、主次 CTA 高度均为 `44px`、副标题 `display: none`、Band B 卡片宽 `323px`（`86vw`，右露 12%）、SEO `<details>` 保留在移动 DOM（`display: block`） |
| **V-07（D-08a · Desktop SEO）** | ✅ PASS（Playwright 实测） | `1440×900` 实测：`h1Count === 1`、`canvasCount === 0`、`scrollWidth === 1440`、完整可抓取正文与 `alt` |
| **V-08（D-09 · 叙事顺序）** | ✅ PASS（实测） | 严格遵循 Trust（Band A 信任单行与币种三层 + Band B 三联实证）→ Motivate（Band A 价值主张/热区/主次 CTA）→ Remember（暖纸接缝 + Band C 深金属长视频收口条） |
| **V-09（PALETTE 与零裸 Hex）** | ✅ PASS | `STRICT_HEX=1` 扫描裸 Hex = `0`；主 CTA 与 Band C 顶边均复用 `<Seam aura="true"/>`（`--sv-seam` + `--sv-seam-aura`） |
| **V-10（六总闸与清洁生产）** | ✅ PASS（Playwright 实测） | 实测 `?sv_kv=off`（`state=timeout_hidden`、`trustHidden=true`）、`?sv_season=off`（`state=season_off`、`orderByHidden=true`）、`?sv_3d=off`（`ctaAlive=true`）、`?sv_motion=off` 与 `#sv_motion=off`（`state=motion_reduced`、`data-sv-motion="off"`）、`?sv_agent=off`（`agentHidden=true`）；生产零 `DEMO`/调试控件 |
| **V-11（交易、币种与品牌保护）** | ✅ PASS（静态） | 写死交易数字 = `0`；KV 五禁零触碰；币种三层槽位 `currency-note` 存在且零前端换算；品牌词保护就绪 |
| **V-12（跨模板与 0 Hot）** | ✅ PASS | 0 Hot / 0 GLB；已通过 `code_checklist.py dep` 登记 `hero-bridge → home-core-showcase` |
| **V-13（Shopline OS 3.0 后台）** | ✅ PASS（Shopline 实机） | Shopline OS 3.0 后台实机通过：无编译报错、原生 `{{#stylesheet}}` 加载正常、零二进制裂图、61 项全英文 `{{#schema}}` 含 `pin_1..3_product` 商品引用（实机展示 `$68.00`）可正常保存预览 |

---

## 三、下一步
- 三项硬门槛（AMBER-01 / AMBER-02 / HYGIENE-01）全部闭环，已按协议 `06` 提交 `requests/V1/hero-bridge-L5v03-v1.request.md` 供 Gemini 复核与用户批准。

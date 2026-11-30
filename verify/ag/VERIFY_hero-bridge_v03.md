# VERIFY_hero-bridge_v03.md（Antigravity 自验报告 · L5@v03 基准线）

> **模块：** `hero-bridge` ｜ **手稿版本：** `L5@v03` ｜ **分支：** `ag/hero-bridge-L5v03`
> **协议依据：** 总协议 v3.0（00）· Antigravity 工程施工协议 v3.0（04）· 施工记录协议 v2.0（09）· 全局协议 v2.0（10）
> **实诚说明：** 本报告严格区分「静态/脚本自动校验通过」与「需 Shopline 线上后台与浏览器实机校验」两类，未在真实浏览器或 Shopline 后台实测的条目明确标 `⏳ 待实机复验`，绝不美化。

---

## 一、资产预算自检（L5@v03 §6 · 0 Hot / 0 GLB / 5 组 2D）

| 资产 ID | 落点 | 实测体积 | 预算上限 | 结论 |
|---|---|---|---|---|
| `SV_HB_PLANB_STILL_v02` | `web/public/hero-bridge/planb-still-4x3.webp` / `16x10.webp` | 4,044 B / 2,952 B | ≤140 KB | ✅ PASS |
| `SV_HB_MACRO_LOOP_v02` | `web/public/hero-bridge/macro-poster.webp`（短片通过 schema 注入） | 4,602 B | 静帧 ≤70 KB / 短片 ≤1.2 MB | ✅ PASS |
| `SV_HB_STORAGE_STILL_v02` | `web/public/hero-bridge/storage-still.webp` | 3,050 B | ≤90 KB（零人物/人脸） | ✅ PASS |
| `SV_HB_CERT_THUMB_v02` | `web/public/hero-bridge/cert-thumb.webp` / `cert-preview.webp` | 2,236 B / 5,184 B | ≤45 KB / ≤180 KB | ✅ PASS |
| `SV_HB_FILM_POSTER_v02` | `web/public/hero-bridge/film-poster.webp`（片源 0 预加载） | 2,444 B | ≤60 KB | ✅ PASS |
| 3D / Hot 预算 | 本区块全量扫描 | 0 Hot / 0 GLB / 0 WebGL | 0 | ✅ PASS |

---

## 二、L5@v03 验收清单逐条核验（V-01..V-13）

| 条款 | 判定 | 证据 / 说明 |
|---|---|---|
| **V-01（结构与心智）** | ✅ 通过（静态） | Band A（Plan B 3-Pin）+ Band B（三联实证）+ Band C（深金属 BrandFilmCloseBar）齐备；0 私有 `#mobileBar`；无「立即付款 / Pay Now」、倒计时、假稀缺、人物/吉祥物或节日食物 |
| **V-02（Plan B 3 锚点）** | ✅ 通过（代码） | 3 枚 `.sv-hb-pin` 点击展开 `.sv-hb-popover`，缺价自动隐藏价格行，`Esc` / `×` 关闭后 `prev.focus()` 精确归还触发锚点 |
| **V-03（DQ 7 态与超时）** | ✅ 通过（代码） | 支持 `idle` / `hydrating` / `empty_feed` / `media_cert_fault` / `timeout_hidden` / `season_off` / `motion_reduced`；动态条默认 `hidden` + `textContent` 安全写入，无裸 `{{...}}` 与 `· ·` |
| **V-04（幂等锁）** | ✅ 通过（代码） | `checkIdempotent()` 2500ms 窗口拦截主 CTA 与外链连点，仅执行 1 次并弹出非阻塞 `.sv-hb-toast` |
| **V-05（全局 Portal 与焦点）** | ✅ 通过（代码） | Card 03 报告预览与 Band C 长视频统一复用全局 `window.SVRootPortal.create()`（零模板内副本，长视频 `preload="none"` 懒加载），`Esc` 由全局 Portal 归还焦点至触发按钮 |
| **V-06（D-08b · 375px 快流量）** | ⏳ 待实机复验 | CSS 已设 `≤720px` 隐副标题、`16:10` 静物、44px 单手双 CTA、Band B `86vw` 横滑轨（页面 `overflow-x: clip` 0px 横滚）、首屏图 2.9KB（≤140KB）、SEO `<details>` 保留 DOM；需真机/浏览器 375px 实测 |
| **V-07（D-08a · Desktop SEO）** | ✅ 通过（静态） | 服务端直出单一 `<h1>`（=1）、有序 `<h2>/<h3>`、完整可抓取正文与 `alt` / `aria-label`、0 WebGL 阻塞 |
| **V-08（D-09 · 叙事顺序）** | ✅ 通过（静态） | 严格遵循 Trust（Band A 信任单行与币种三层 + Band B 三联实证）→ Motivate（Band A 价值主张/热区/主次 CTA）→ Remember（暖纸接缝 + Band C 深金属长视频收口条） |
| **V-09（PALETTE 与零裸 Hex）** | ✅ 通过 | `STRICT_HEX=1` 扫描裸 Hex = `0`；主 CTA 与 Band C 顶边均复用 `<Seam aura="true"/>`（`--sv-seam` + `--sv-seam-aura`）；禁用 `seam` 蓝铺大底或小号正文 |
| **V-10（六总闸与清洁生产）** | ✅ 通过（静态+代码） | `?sv_kv=off` / `?sv_season=off` / `?sv_3d=off` / `?sv_motion=off` / `?sv_agent=off` 均支持 `search + hash`；生产零 `DEMO` 与调试按钮 |
| **V-11（交易、币种与品牌保护）** | ✅ 通过（静态） | 写死交易数字 = `0`；KV 五禁零触碰；币种三层槽位 `currency-note` 存在且零前端换算；`SpaceVanta` 已加 `translate="no" class="notranslate"` |
| **V-12（跨模板与 0 Hot）** | ✅ 通过 | 0 Hot / 0 GLB；已通过 `code_checklist.py dep` 登记 `hero-bridge → home-core-showcase` 跨模板依赖 |
| **V-13（Shopline Schema）** | ✅ 通过（静态） / ⏳ 待后台上传 | `{{#schema}}` 58 项全英文配置项 + `presets` JSON 解析通过；无裸 `{{...}}`；需上传 Shopline 编辑器实测 |

---

## 三、CI 闸门与下一步
- 本分支将通过 `scripts/check_gates.sh` 全部门禁（路径所有权、零裸 Hex、学习记录、交付清单、代码清单）。
- 按协议 06，基准线合入落地后，如需推进交付前默认一轮变体，将先提交 `requests/V1/*.request.md` 经 Gemini 复核与用户批准后再开跑。

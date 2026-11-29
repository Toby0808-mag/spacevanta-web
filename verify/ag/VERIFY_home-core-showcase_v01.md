# VERIFY_home-core-showcase_v01.md（Antigravity 自验报告 · L5@v01 基准线）

> **模块：** `home-core-showcase` ｜ **手稿版本：** `L5@v01` ｜ **分支：** `ag/home-core-showcase-L5v01`
> **协议依据：** 总协议 v3.0（00）· Antigravity 工程施工协议 v3.0（04）· 施工记录协议 v2.0（09）· 全局协议 v2.0（10）· 交付协议 v1.0（11）· 模型与全局驱动协议 v1.0（12）· 路径配置协议 v1.0（13）
> **实机实测状态：**
> - ✅ **Playwright Chromium（`1440×900` & `375×812`）运行态实测：** 全部 PASS（`errors: []`）。
> - ✅ **DEFERRED 模拟轮提案：** 已提交 `deferred/def-hcs-models-sim-01/PROPOSAL.md`（及 `workers/season/routes` 提案），`links/LINKS.md` 17 条登记通过 `scripts/links_check.py`。
> - ⏳ **Shopline OS 3.0 后台实机验证（V-13）：** 已备好纯代码 4 文件增量包 `home-core-showcase_L5v01_increment_shopline.zip`（零二进制 `.webp`/`.svg` 依赖），待用户上传 Shopline 后台保存预览确认后刷新 V-13 为 PASS。

---

## 一、Playwright Chromium 运行态实测结果（`1440×900` & `375×812`）

| 验收项 | 实测结果 | 实测数据证据 |
|---|---|---|
| **V-01 / V-02（二元架构 & 商品池彻底解耦）** | ✅ PASS | 默认 `canvasIdle = 0`；切换 Scene 时刻 2 后标题更新为 `Afternoon Transit — Modular Carry`，`bundleHidden = true`，MTO 休眠带高度 `220px`（≤300px），全 DOM 零跨池按钮 |
| **V-03（Bundle 掀盖浮卡与受控退回）** | ✅ PASS | 点击 Cold P2 → `data-sv-state="bundle_hot_open_72"`、`activePool="bundle"`、`canvasCount = 1`、4 张卡片浮出不自动收回；按 `Esc` 后 `bundleHidden = true`、`focusBackToPeek = true` |
| **V-04（MTO M1 双阶段引入与零价格）** | ✅ PASS | 点击 `01map` → `Mode A1` 接管唯一 `<canvas>`（`canvasCount = 1`）→ 切 `Mode A2` 后 `state="mto_layer_split_02"`、`prefillVisible = true`、`zeroPriceInMto = true` |
| **V-05 / V-P6（单持久 WebGL & dispose 回收）** | ✅ PASS | Bundle 与 MTO 切换期间活跃 `<canvas>` 恒为 `1`（Hot `1/4`）；执行 `disposeNow()` 后 `geometriesAfterDispose = 0`（回落基线 `0`） |
| **V-06 / V-P5（降级与全局 Portal）** | ✅ PASS | 点击 `View Full Poster` 后全局 `.sv-root-portal` 直挂 `document.body`（`mountedOnBody = true`、`data-open="true"`），`Esc` 关闭归还焦点 |
| **V-07（PALETTE 零裸 Hex）** | ✅ PASS | `STRICT_HEX=1 scripts/check_gates.sh` 裸 Hex = `0`，全消费 `--svd-*` / `--sv-*` |
| **V-08 / V-11（DQ 态 & 六总闸）** | ✅ PASS | `data-sv-slot` 默认 `hidden`；支持 `search + hash` 六总闸与 `[data-sv-sr-live]` 三段播报 |
| **V-09（2.5s 幂等锁 & 点击零失灵）** | ✅ PASS | 2.5s 内连点 3 次弹出非阻塞 `.sv-hcs-toast`（`toastVisible = true`）；CSS 已设 `[data-action] * { pointer-events: none; }` |
| **V-10（Mobile 375px D-08b & Desktop D-08a）** | ✅ PASS | `375×812` 实测 `scrollWidth === 375`（`0px` 横滚）、`mobileBarVisible = "flex"`（含 `safe-area`）、SEO `<details>` 保留于 DOM（`seoDetailsInDom = true`） |
| **V-12（全球协议 & 品牌保护）** | ✅ PASS | `SpaceVanta` 已加 `translate="no" class="notranslate"`；写死交易数字 = 0；Checkout 改动 = 0；38 项全英文 `{{#schema}}` |
| **V-13（Shopline OS 3.0 实机后台）** | ⏳ 待后台上传 | 零二进制 `.webp`/`.svg` `asset_url()` 依赖，使用 Sline 原生 `{{#stylesheet}}` + `{{#var}}`/`{{#set}}` + Shopline 商品引用，待后台保存预览确认 |
| **V-14（`links/LINKS.md` & 跨模板依赖）** | ✅ PASS | `links_check.py` / `paths_check.py` / `check_gates.sh` 全绿；已登记 `home-core-showcase → hero-bridge` 跨模板依赖 |

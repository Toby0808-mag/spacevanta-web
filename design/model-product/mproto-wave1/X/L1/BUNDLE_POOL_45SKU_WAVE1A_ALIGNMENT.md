# 五大 Bundle Pool（45 SKU 零压货基准池）× Wave 1A 三维分层与市场合规对齐表

- **归属节点**：`sv-models/商品模型/mproto-wave1/X/X/L1/对齐事项/BUNDLE_POOL_45SKU_WAVE1A_ALIGNMENT.md`
- **业务规范锚点**：`SV-SPEC-01..04-v2.1` · 用户确认日期：`2026-12-02`
- **核心原则**：此 45 SKU 为 `CatalogFeedAdapter`（及未来 `workers/catalog` D1）首期冷启动种子池而非写死上限；平面软袋耗材走升级版 `Auto M-Proto v1.1` 动态合成，异形器物与场景灵魂锚点走真立体 `hero_3d`。

---

## 一、 五大 Pool 全量三维渲染层级与 `/en-ca/` 首月合规总表

| Pool 编号与修正后英文名/副标题 | SKU 范围 | Wave 1A 后三维挂载分级 | `/en-ca/` 首月准入（`edible === false` 严筛） |
| :--- | :--- | :--- | :--- |
| **Pool 1 · Coffee & Tea Rituals**<br>*Specialty espresso sticks, 3-second cold-brew crystals, zero-sugar matcha, and evening herbal teas.* | `P1-01, P1-02, P1-03, P1-04, P1-05R, P1-06, P1-07, P1-08, P1-09`（清退原 `P1-05` 猴头菇） | `P1-01/02/05R/06/08`：既有 `hero_3d`<br>`P1-03/04/07/09`：`Auto M-Proto v1.1`（`pouch / tin_jar`；其中 `P1-07` 留 Wave 1C 择优立体化） | **全池屏蔽（0 款）** — 全部 `edible: true` |
| **Pool 2 · Smart High-Fibre Breakfast**<br>*Savory plant-protein oats, overnight chia mixes, oat bran, and **low-GI coconut sugar**.* *(已清零 squeeze honey)* | `P2-01, P2-02, P2-03, P2-04R, P2-05, P2-06, P2-07, P2-08R, P2-09`（清退原 `P2-08` 荔枝蜜、改 `P2-04R` 纯素咸燕麦） | **`P2-09`：Wave 1A 重塑真立体扁方油嘴铁罐**<br>`P2-01/02/04R/08R`：既有 `hero_3d`<br>`P2-03/05/06/07`：`Auto M-Proto v1.1`（`pouch`） | **全池屏蔽（0 款）** — 全部 `edible: true` |
| **Pool 3 · Clean-Label Desk & Pantry Snacks**<br>*Portion-controlled nut crisps, single-ingredient freeze-dried fruit, and nut-free roasted bites.* | `P3-01, P3-02, P3-03, P3-04, P3-05, P3-06, P3-07, P3-08, P3-09R`（清退含火腿苏打饼；5–9 月 `P3-03 -> P3-06` 自动换品） | `P3-01/02/03/05/06/08/09R`：既有 `hero_3d`<br>`P3-04/07`：`Auto M-Proto v1.1`（`pouch`）<br>**附 `P3-01-TASTE`（第 6 格试吃包）**：挂载新增 `SV_MPROTO_BASE_tasting_sachet.glb` | **全池屏蔽（0 款）** — 全部 `edible: true`（加站第 6 格仅展示满箱 10% 提示，不派食饮试吃包） |
| **Pool 4 · Compact Bar & Tabletop Tools**<br>*No-drip syrup cruets, 0.1g timer scales, ceramic-lined tumblers, and 30cm bamboo organizers.* | `P4-01 ~ P4-09`（全员中性牛皮盒现货 + 东莞仓暗刻极简 `SV` 微标；`P4-04` 锁 AAA/合规 UN38.3） | **`P4-06`（双层竹架）、`P4-04`（数显秤）：Wave 1A 重塑真立体**<br>`P4-01/02/05/07/08`：既有 `140–192 tris` 真立体 `hero_3d`<br>`P4-03/09`：`Auto M-Proto v1.1`（`craft_box`，留 Wave 1C 立体化） | **全员准入（9 款）** — 全部 `edible: false` |
| **Pool 5 · Custom & Gift Studio**<br>*Laser-engraved tumblers, 48-hour fresh-roasted beans, custom-cut diatomite mats, and seasonal artisan gifts.* | `P5-01, P5-02R, P5-03R, P5-04, P5-05, P5-06, P5-07, P5-08, P5-09`（清退短保含乳巧与内置锂电灯） | **`P5-08`（抹茶碗竹筅木盒）、`P5-04`（硅藻土铭牌垫）、`P5-02R`（滑盖无乳黑巧木盒）：Wave 1A 重塑真立体**<br>`P5-01/03R/05`：既有 `140–192 tris` 真立体 `hero_3d`<br>`P5-06/07/09`：`Auto M-Proto v1.1` | **精准放行 7 款非食饮器物**（`P5-01, P5-03R, P5-04, P5-05, P5-07, P5-08, P5-09`）；**强制拦截 `P5-02R` 与 `P5-06`（`edible: true`）**，全站加站首月合计 **16 款** 合规纯器物！ |

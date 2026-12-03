# L3 交付包说明（`sv-theme/privilege-pass` · v01）

## 1. 包内文件清单
- `L3_privilege-pass_preview_v01.html`：单文件零外链离线交互预演原型（直接双击在任意现代浏览器打开即可全功能操作）。
- `L3_r1_r2_核验单_privilege-pass_v01.md`：`r1/r2` 档位实测数据、高 DNA 量化配平、四市场与双刺故障注入核验单。
- `L3D_01..07_*.png`：7 张纯灰度（8-bit Grayscale `L` 模式）架构与状态流转线框图，供 L4 九维复核与施工对齐留档。
- `IMPORT_MAP.md` & `SHA256SUMS.txt`：三端导入路径映射与逐字节校验表。

## 2. 离线预演操作指南
打开 `L3_privilege-pass_preview_v01.html` 后，可通过顶部深色 `L3 PREVIEW HARNESS` 控制台依次验证：
1. **双态鉴权**：切换 `Guest (Only Preview)` 与 `Member (Active)`；
2. **四市场路由**：切换 `/en-us/`（USD 海空双轨）、`/en-gb/`（GBP 空运单轨 + `£135` 护栏）、`/en-ca/`（CAD + Phase-1 `edible=0` 非食饮门控）、`/en-hk/`（HKD 近程单轨）；
3. **机制热插拔**：点击 `+ Hot-Plug PM-03b` 与 `PM-02 ON/OFF`，观察 Bento Mechanism Deck 零改码自适应排布；
4. **`5+1` 边界测试**：在 PM-01 卡片内点击 `Remove 1 Paid Item (Test <5 Strip)` 验证 `<5` 自动剥离 Bay 6 与 `10% -> 8%` 降档；
5. **双刺与旁路测试**：切换 `?sv_motion=off (r1)`、`?sv_season=off`、`Spike 1: Worker Timeout` 与 `Spike 2: Empty Handle`。

## 3. 下一步推进（L3 -> L4 -> L5@v01）
确认本 L3 预演与核验单无误后，即可直接进入 **`L4` 九维复核**并同步签发 **`L5@v01` 正式施工对齐稿**（对齐 `web/sections/sv-privilege-pass/` + `web/public/sv-privilege-pass/` + `web/i18n/`）。

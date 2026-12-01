# VP_REPORT.md · Bundle B 代 V1 四轨受控放开跑测与择优决胜报告

- **REQUEST_ID**: `bundle-B-L3r2-v1`
- **PROJECT_SCOPE**: `bundle-B-L3r2-v01`（总包干 `2.4% / 10,080,000 token` 内含 `V1 CAP = 2,520,000`）
- **SANDBOX_PATH**: `u-runs/ag/VP/V1/bundle-B-L3r2-v1/_trial/`
- **BASE_ASSET**: B 代单层净空 `Child_Tray_B.glb`（`LOD0` / `LOD1`）+ 1:1 轻量 `M-Proto`（`LOD2 <= 12k tris`）
- **BUSINESS_SPEC_ALIGN**: 对齐 Drive《业务概览对齐》（`SV-SPEC-01..04-v2.1` 汰换后 45 SKU 共享池；`P3-01 低 GI 抹茶坚果脆` 保留于 Pool 3 共享池供自选与试吃，不作为四大冷流 Scene 主推款）

---

## 一、四轨实测量化对比总表（供用户择优勾选 1–2 项组合转正）

| 跑测轨道 | 候选项 A | 候选项 B | 核心实测量化指标 | 工程推荐结论 |
| :--- | :--- | :--- | :--- | :--- |
| **V1-T1（必跑）**<br>Cold 2D 精密复刻视角 & 84:16 侧栏蓝缝权重 | **`T1-A`**：3/4 微俯等轴测（1:1 锁齐 Hot `S3` 机位）+ 84:16 侧栏蓝缝 `beta = 0.32` | **`T1-B`**：微倾俯视切角（高角度俯看）+ 84:16 侧栏蓝缝 `beta = 0.42` | • `borderAlphaMax`：双项均为 **`0`**<br>• 边缘白边占比：双项均为 **`0.00%`**<br>• 同源 `DeltaE2000`（vs Hot `S3`）：**`T1-A = 0.05`（PASS `<= 2.0`）** vs `T1-B = 2.839`<br>• S0 零开销：双项均为 **`0 WebGL · 0 GLB`**<br>• 暖冷比 `W/C`：`T1-A = 2.52` vs `T1-B = 2.38`（均 `>= 1.60`） | **推荐 `T1-A`**：同源色差仅 `0.05` 且与 `S3` 3D 托盘机位 100% 重合，升维零视角跳变，`beta = 0.32` 在枪灰侧栏上克制高级。 |
| **V1-T2**<br>活跃子模型 `LOD1` 降级阴影方案 | **`T2-A`**：`Child_Tray_B_lod1.glb` + `512×512` 轻量 PCF 软阴影 + 45° 亮钢斜接倒角 | **`T2-B`**：`Child_Tray_B_lod1.glb` + 暖纸烘焙接触底影（`shadowMap = false`） | • 单帧开销：`T2-A = 106 drawCalls / 3,046 tris` vs **`T2-B = 59 drawCalls (-44.3%) / 1,580 tris (-48.1%)`**<br>• GLB 解码耗时：`15.2 ms`（SwiftShader CPU 光棚编译约 `4.5s`）<br>• `375px` 触控投影：最小槽位 `61.5 px >= 44 px` | **推荐响应式分层（Desktop `>=768px` 用 `T2-A` 立体软阴影，Mobile `<768px` 自动走 `T2-B` 省 44% Draw Calls）**。 |
| **V1-T3**<br>第 6 格动态增益槽 & 48h 激光轻定制锚点 | **`T3-A`**：暖纸虚线金属框 + `+$0 Privilege · New-Arrival Tasting Slot ($0 Extra Shipping)` | **`T3-B`**：暖纸虚线金属框 + `Add 6th Piece · Unlock 10% Routine Saving + Free US Air >= $130` | • 双项均高亮标出 **1 件东莞仓 48h 激光轻定制锚点**（`P5-05` / `P5-08` / `P5-04`）并联动 F2 `Ship Together` 单箱 DDP 提示（`checkout*` 零触碰） | **推荐按市场/件数智能切换（或主选 `T3-A` 试吃破冰 + 悬停提示 `T3-B` 满箱礼遇）**：5 件态用 `$0 Privilege` 试吃消除凑单压迫感，契合 `SV-SPEC-03` 禁大额折扣码纪律。 |
| **V1-T4**<br>信任微组件与双态覆标抽屉排版密度 | **`T4-A`**：单行饮食胶囊 + 左右双栏 `What Arrives at Your Door` 透视抽屉 + 常驻单行 G-0 只读条 | **`T4-B`**：单行饮食胶囊 + 纵向紧凑叠排 `What Arrives` 抽屉 + 常驻单行 G-0 只读条 | • 饮食胶囊：`Nut-Free / Caffeine-Free / 0g Added Sugar / 100% Vegan`<br>• 点击布局偏移：**`CLS = 0.000 px`**<br>• G-0 大模型调用：**`llmCallsCount === 0`**<br>• `375px` 横向溢出：双项均为 **`0px`（`scrollWidth = 375`）** | **推荐响应式合体（Desktop 用 `T4-A` 左右双栏直观对照，Mobile `<=767px` 用 `T4-B` 纵向紧凑省屏高）**。 |

---

## 二、四大冷流交融 Scene + 高温季换季批渲染清单（`cold_webp/` 共 10 张 RGBA WebP）

1. **`scene_01`（30cm 极窄咖啡角 · 5 件 + 第 6 格增益位）**：`P4-06` 30cm 竹架 + `P4-04` AAA 计时秤 + `P4-05` 高硼硅钢嘴瓶 + `P1-02` 陈皮深烘挂耳 + **`P5-05` 48h 激光刻名陶瓷内胆杯**。
2. **`scene_02`（14 天零决策晨间箱 · 5 件 + 第 6 格增益位）**：`P2-01` 高纤燕麦麸 + `P2-02` 燕麦豆奶轻享装 + `P1-01` 常温浓缩咖啡液条 + `P4-07` Tritan 干湿分离杯 + `P3-02` 杂果燕麦脆。
3. **`scene_03`（反甜腻咸口高纤盒 · 6 件满箱）**：`P2-04R` 纯素菌菇昆布咸燕麦 + `P2-01` 纯燕麦麸 + `P3-08` 非油炸毛豆脆 + `P3-05` 纯素海苔脆 + `P4-02` 暗刻 SV 标陶瓷研磨器 + `P2-09` 255ml 黑芝麻油铁罐。
4. **`scene_04`（居家冰抹茶与仪式礼盒 · 5 件 + 第 6 格增益位）**：**`P5-08` 德化窑变抹茶碗竹筅刻字木盒** + `P1-06` 0 糖冷溶抹茶微粉 + `P1-08` 0 糖生椰桂花浓缩条 + `P4-08` 双层防烫冰杯 + **`P5-04` 按尺裁切零石棉硅藻土垫**（严格执行 `P3-01` 不作 Scene 主推）。
5. **`scene_seasonal_warm`（5–9 月高温季防融化自动换品）**：`P3-03` 黑巧坚果团自动切换为 `P3-06` 低温慢烘香料腰果。

---

## 三、对比图留证路径（`renders/`）

- `renders/compare_V1_T1_84_16_rail_composite.png`（84:16 侧栏合成对比：`T1-A beta=0.32` vs `T1-B beta=0.42`）
- `renders/compare_V1_T2_lod1_shadow_200pct.png`（活跃子 `LOD1` 阴影与 45° 倒角 `200%` 对比：`T2-A` vs `T2-B`）
- `renders/compare_V1_T3_bay6_bonus_vs_upgrade.png`（第 6 格动态增益槽与 48h 激光微标对比：`T3-A` vs `T3-B`）
- `renders/compare_V1_T4_drawer_density_375px.png`（`375px` 移动端双态覆标抽屉与饮食胶囊密度对比：`T4-A` vs `T4-B`）

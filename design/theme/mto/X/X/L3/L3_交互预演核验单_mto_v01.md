# L3 交互预演与 r 档通过口径核验单：`sv-theme/mto`

- **标准交付树路径（`11 §2`）**：`sv-theme/mto/X/X/L3/预演与实测/L3_交互预演核验单_mto_v01.md`
- **对应交互预演文件**：`sv-theme__batch1__L3__交互预演工作台_v01.html` → 顶部页签 `1B · mto (/mto · 1-to-2-to-3 Spine · r3)`
- **协同锚点**：对齐 **`L5_mto_A_v02_手册.md`** 及 **`PATCH-v02.1`（`T10` 后台可制定 + Worker 动态槽位 + 动态 `hold_hours`）**

---

## 一、 交互预演可操作验收路径

1. **板块 1 → 板块 2 → 板块 3 跨板块 `<=120ms` 强关联验证**：依次点击板块 1 左右 4 枚卫星方块（`Track A` 轻定制 vs `Track B` 零关税家具），验证板块 2 工程检定参数/可批拒批边界表、板块 3 左侧锁定模型回显及右侧双模态按钮（Track A 显 `Add to Routine Box` 合发按钮 / Track B 仅显 `$0` 评估请求）零延迟同步切换。
2. **`PATCH-v02.1` 后台 `T10` 动态换槽与未建模兜底测试**：切换页面上部 `Admin Override mto_slot_2_sku` 下拉框（`P5-08 抹茶碗木盒` ↔ `P5-04 零石棉硅藻土垫` ↔ `Unmodeled New SKU → SV_MTO_PROXY_PEDESTAL.glb`），验证槽位 2 无需改代码即时换装且三段主轴联动不断裂；切顶栏市场至 `/en-us/` 验证槽位 3 自动映射为美区反倾销合规餐边架。
3. **双向热点绑定与三向人工审核状态轨**：互点板块 1 的 `HS_ENGRAVE_ZONE / HS_FOOTPRINT_DIM / HS_MATERIAL_PROOF` 与板块 2 的三张检定卡验证双向聚焦；点 `Submit Customization Request ($0 Now)` 验证 `SVFX_pedestal_ack` `<=420ms` 脊线脉冲，再切换 `Simulate Engineer Decision` 核验 `Pending / Quoted (动态读取市场 hold_hours: 24h/32h/48h) / Adjustment Needed / Declined` 三向结果。

---

## 二、 规则 `r-1` 分档可验证通过口径表

| 档位 | 核验项编号与可验证指标 | 预演态核验结果 |
| :--- | :--- | :--- |
| **`r1` 静态基线** | 100% 锁死「`$0` 提交可行性评估 → 72h 工程师审核」风控定性（零 `Buy Now` 自动接单误导），100% 清退带电小家电 | ✓ PASS |
| **`r2` 双向主轴** | 板块 1↔2 锚点双向高亮、`cm/inch` 单位切换、公差滑轨回显至板块 3 全程 `CLS = 0.000` | ✓ PASS |
| **`r3` 舞台与回执** | `1+4` 舞台 `bbox.min.y === 0` 零穿底 + 三级槽位动态解析（含 `SV_MTO_PROXY_PEDESTAL` 兜底）+ `<=420ms` 脊线回执脉冲及超时静默回退合规 | ✓ PASS |
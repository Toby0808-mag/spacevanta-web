# VERIFY_scene_products — Tumbler VP 转正收口 + Matcha NOTIFY 冻结

## 1. Oil Paintings Coffee Tumbler（`scene-tumbler-misswiss-relief-motion-v01` · `L4_RESULT: PASS` · 转正合入）
- **版本与路线**：`L5@v02+VP-R2`（方案 A，`assets/3d/products/sku_oil_coffee_tumbler/` + `web/public/sv-driver/SVDriver.js`）
- **二轮 4 项闭环实测**：
  1. 全大写 **`MISSWISS`** 铭牌（DOM/Alt 标 `translate="no" class="notranslate"`）+ 彻底移除外壁 `450–150ml` 雕刻数字与刻度槽，容量规格迁入 `HS_TUMB_02`（`3D Impasto Gold-Foil Relief & Capacity Spec`: `450ml · SUS316 Vacuum Insulated · 6h Hot / 12h Cold`）。
  2. `MODEL_MANIFEST.json` 中 `lod0 / lod1 / lod2` 的 `r_tier` 修正为 `r3 / r2 / r1`，并预留 `target_r2_key_v35: "sv-model/product/oil-paintings-coffee-tumbler/..."`。
  3. 满 `r3` 静息光外溢：`19.73%` 舞台容器 / `10.31%` 全视口，`oilBleedPixels = 0`，$W/C = 1.71 \ge 1.60$，`pureBlackPct = 0.00%`。
  4. **三层技术闸 A/B/C（`0 Errors`）**：
     - `LOD0`: `2,173,676 B`（`sha256: 168910b8197b3d68018d634e48078512e0169141bdfa20c154b78aabb819ceed`），Three.js `GLTFLoader` **`366.3 ms`**（`< 2500 ms`），R3F `useGLTF` **`699.6 ms`**（`ok: true`, `nodes: 40`），SwiftShader `6.2 fps`。
     - `LOD1`: `994,516 B`（`sha256: 3c803c33f90f3dcb4eb0118030680032d65ced9f5677f50f4d6c235e0c82bd24`）。
     - `LOD2`: `262,540 B`（`sha256: 1fe38529117291feca17f09a529367d92b439883f36fcf1d6ae267e6a8939ffd`，`r3StageAuraPresent: false`）。
     - `poster1600.png`: `83,924 B`（82.0 KB <= 90 KB）。
- **SVDriver.js 并入**：三部位 Raycaster 触碰逻辑（`clip_tumbler_lid_open` / `clip_tumbler_relief_pan` 拖拽打断 / `clip_tumbler_lanyard_sway`）+ `sv:scene:tumbler_lanyard_sway` 只读事件 + `?sv_motion=off` `0ms` 定格 + `MISSWISS` 与 `BRAND_TERMS` 5 词保护；零裸 Hex。

## 2. Matcha Nut Crisps（`NOTIFY_scene_products_matcha_v01.md` · `REJECTED_AND_TERMINATED`）
- **NF-SP-01**：沙箱 `_trial/` 禁止转正合入并已清理，不再投入任何后续 Token。
- **NF-SP-02**：`assets/3d/products/sku_matcha_nut_crisps/MODEL_MANIFEST.json` 标记 `DEPRECATED_DO_NOT_DEPLOY`（`deploy_to_r2: false`），不上云生产 R2 桶 `sv-models`；`links/LINKS.md` 中 `scene-products-matcha` 改为 `DEFERRED|def-scene-slot3-sku-swap` 并附 [PROPOSAL.md](../../deferred/def-scene-slot3-sku-swap/PROPOSAL.md)。
- **NF-SP-03**：`SVDriver.js` 保留 `promote() / demote()`、Esc 归焦、60s 空闲 `dispose()`、3000ms 超时静默回退与 5 词保护通用底座；`sku_matcha_nut_crisps` 预设与 `sv:scene:matcha_*` 事件标为 `DEPRECATED_PENDING_SKU_SWAP`。
- **NF-SP-04**：Scene 屏 3 暂走原生 Cold 2D 静图卡片（S0：0 WebGL / 0 GLB）；Bundle 6 格不挂载 Matcha `LOD2`。

## 3. VP 复核池（150,000）决算封账
- Tumbler：74,200 (R1) + 12,400 (R2) = **86,600 / 90,000**（`L4_RESULT: PASS`）
- Matcha：31,500 (R1) + 24,600 (R2) = **56,100 / 60,000**（`REJECTED_AND_TERMINATED`）
- 合计：**142,700 / 150,000**（结余 7,300 自动作废清零，零超池）

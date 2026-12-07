# Stage 3 终审分支回查清单（对照 Theme v2.0 架构基准线）

- **用途**：在进入 Stage 4 之前，开独立复核线拉回终审 Stage 3 产物跑一遍**架构级体检**（不纠结 Stage 3 局部细枝末节，死盯地基牢固度、基准方向与三性可用性）。
- **签发时间**：2026-12-06T21:20:00+09:00

---

## 一、地基牢固度核查（18 个 Stage 1 L5@v02 冻结文件）
- [ ] `git diff <bedrock-freeze-sha>..HEAD -- <18 bedrock paths>` 输出 **0 bytes**。
- [ ] 全站新增/修改 CSS 严格落于 `@layer sv.template`，**0 个 `!important`**（锁层外）、**0 裸 Hex**、**0px 纯白 `#FFFFFF`**。
- [ ] `LOCK-Z0`（Checkout 0 改动、三脚本物理不加载）与 `LOCK-Z1`（价格/折扣/件数/加购 `animation: none`）实测全绿。
- [ ] 唯一运营主体（广东空间跨境）与香港仅作 Stripe 收款声明全路由核验无误，零 `HK$`/`HKD`。

## 二、三性可用性硬核校验（兼容 / 扩容 / 延伸）
1. **兼容性（Compatibility）**
   - [ ] 7 条具名 Worker 槽位 + `sv_extra_workers_json` / `sv_worker_registry_url` 动态注册口子未被破坏。
   - [ ] `sv_allowed_worker_origins` 准确配置 Worker 源白名单，非前端域误填。
   - [ ] 接入真实 `GET /v2/catalog/items` 与 `POST /v2/shipping/quote` 时，**Worker 返回真实数据优先级严格高于静态兜底 `media-v3.json` / 占位种子**。
   - [ ] `promotion` / `mto-status` / `market-festival` 三条外围 Worker 接口适配字段完整，未配置端点静默 `UNLINKED` 且不阻塞主交易。
2. **扩容性（Scalability）**
   - [ ] Desktop `r4-spatial` 双阶段渐进加载（Stage-A 速出 + Stage-B 8K–12K 后台升维）不被 3000ms 误杀，切换 2D 时 2ms 内中止 Stage-B。
   - [ ] Mobile 375px 自动显存钳制 `<= 4K`（0 条 8K/12K 违规请求），单 WebGL 上下文池 `maxContexts <= 1`。
   - [ ] Bundle 池维持 `lightweight-card-mproto-only` 防扩池显存雪崩，KTX2 解析与 `registerRendererBackend('webgpu')` 自动回退 `webgl2` 完好。
3. **延伸性（Extensibility）**
   - [ ] 可零侵入挂载新立项的 `PALETTE v2.0` 增量类目延伸色表（`sv-palette-v2-ext.css` + `[data-sv-palette-ctx]`）。
   - [ ] `sv-eco-store.registerSlice` 状态扩展与核心命名空间保护（拒绝覆写 `boxes` 等核心槽）有效，`registerTemplate` 生命周期畅通。

## 三、对照 v2.0 新基准线的 4 项方向校准点
- [ ] **跨页视图偏好记忆**：`localStorage['sv_view_pref_v2']` 是否已接入或预留唯一挂载口，确保 2D/3D 视图选择跨业务页记忆。
- [ ] **3D 页内直接升维架构位**：Bundle / MTO 的 `data-sv-spatial-portal` 是否具备全功能原地升维挂载位（非外链割裂页，也不退化为传统 2D 大侧栏主导）。
- [ ] **双轨 SEO 物理隔离**：`data-sv-seo-shell="isolated"` 在 8 大核心页及外围页是否 100% 不受 3D/波浪 JS 篡改，且 `r3/r2/r1` 同文异态。
- [ ] **排版分域锁与外围 4 组页（POOL-10~13）**：确认信任政策页（Policy/Legal/Contact）与 Checkout 对正式装饰排版与 3D 保持 **0 容忍**，且 POOL-10~13 已补齐真实页面壳而非留 Stage 1 空占位进 Stage 4。

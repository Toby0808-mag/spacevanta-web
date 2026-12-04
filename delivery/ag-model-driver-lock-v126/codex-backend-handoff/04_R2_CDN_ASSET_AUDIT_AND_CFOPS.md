# 04 · Cloudflare R2 资产全量实测对账与 CFOPS 清单（2026-12-04）

桶名：`sv-models`｜自定义域：`assets.spacevanta.com`（实测直接映射桶根，URL 不带 `sv-model/` 前缀）。

## 一、2026-12-04 实时探测结果（HTTP HEAD 实测）

### 1. Scene 主推 3D 商品（全部 200 OK，前端驱动层已对齐）
- `product/oil-paintings-coffee-tumbler/prod_scene_tumbler_v01.glb` — **200 OK** (`6,425,304 B`)
- `product/oil-paintings-coffee-tumbler/prod_scene_tumbler_v01_lod1.glb` — **200 OK** (`738,092 B`)
- `product/oil-paintings-coffee-tumbler/prod_scene_tumbler_v01_lod2.glb` — **200 OK**
- `product/handmade-filled-choco/prod_scene_choco_v01.glb` — **200 OK**
- `product/handmade-filled-choco/prod_scene_choco_v01_lod1.glb` — **200 OK**
- `product/handmade-filled-choco/prod_scene_choco_v01_lod2.glb` — **200 OK**
- **CORS 实测**：`Access-Control-Allow-Origin` 已正确回显主站域与 Sline 编辑器域。

### 2. MTO 1+4 舞台与商品模型（全部 200 OK）
- `assets/mto/SV_MP_MTO_STAGE_V1C_v02.glb` & `_lod1.glb` — **200 OK**
- `product/mto/SV_MTO_PROD_{P505,P508,P504,CABINET,CONSOLE}_v02.glb` & `SV_MTO_PROXY_PEDESTAL.glb` — **200 OK**
- *注*：v1-2-6 起 MTO 中心与卫星真品展示默认升级为 **3D 立体商品卡**（避免空白素模与 2D 贴图拉伸），待后端 `catalog /catalog/mto` 接入高清实拍图后自动呈现真实商品。

### 3. Bundle Series B 资产（主托盘 200 OK；33 个子模型待补传）
- **已在线 200 OK（且 SHA-256 100% 匹配 `bundle-tray-b.json`）**：
  - `assets/bundle/B/lod0/Child_Tray_B.glb` (`436,964 B`, `20a3ad11...`)
  - `assets/bundle/B/lod1/Child_Tray_B_lod1.glb` (`110,356 B`, `8bbc601e...`)
  - `assets/bundle/B/lod2/Child_Tray_B_lod2.glb` (`49,360 B`, `034c3cf5...`)
  - `assets/bundle/B/mproto-base/SV_MPROTO_BASE_tasting_sachet.glb`
  - `product/p4-01/SV_MPROTO_P4_01_lod2.glb` & `product/p5-02r/SV_MPROTO_P5_02R_lod2.glb`
- **当前 404 待补传（已单独打包 `r2_upload_bundle_B_missing_35_glbs.zip`，共 36 个 GLB，264 KB）**：
  - 5 个 Auto Base：`assets/bundle/B/mproto-base/SV_MPROTO_BASE_{craft_box,flat_case,pouch,stick_box,tin_jar}.glb`
  - 1 个母模型：`assets/bundle/Bundle_MOTHER.glb`
  - 28 个 Hero M-Proto：`product/<kebab-sku>/SV_MPROTO_<SKU>_lod2.glb`
  - *注*：前端驱动层在 v1-2-6 已增加 **3D 程序化实体包装卡降级**，补传前 6 槽亦不会出现空槽或报错；补传后自动无感切换为正式 GLB。

## 二、建议 CFOPS 操作明细（由 Codex 走 CFOPS 审批、用户于 Cloudflare 控制台执行）
1. **Cache Rule 扩容**：当前 `assets.spacevanta.com` 的 `/product/*` 与 `/assets/*` 返回 `cf-cache-status: DYNAMIC`（旧规则仅匹配 `/m/*`）。建议扩展不可变缓存规则覆盖 `starts_with(http.request.uri.path, "/assets/") or starts_with(http.request.uri.path, "/product/")`，Edge TTL 设 30 天 + Browser TTL 7 天（配合版本号后缀防缓存污染），显著降低 6.4 MB GLB 回源延迟。
2. **CORS 维持**：保留对主站域与后台预览域的 `GET / HEAD` 放行，切勿开放写方法。

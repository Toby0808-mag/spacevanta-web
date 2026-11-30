# Scene Batch 3（`prod_scene_matcha_v01` 抹茶坚果脆片）3D 商品模型重跑迭代申请

BASE_ASSET: sv-model/product/sku_matcha_nut_crisps/prod_scene_matcha_v01
HYPOTHESIS: 当前 `prod_scene_matcha_v01.glb` 外包装袋形态与真实「Matcha Nut Crisps」实物差异过大，脆片断裂面与杏仁/开心果颗粒几何形体及烘焙抹茶色泽严重失真（像几何积木拼块而非真实烘焙坚果脆片）；按真实商品包装比例与高真实感烘焙颗粒法线/漫反射贴图重做后，可达到首屏可售级实物还原度。
BENEFIT: 消除首页 Scene 展区与 Hero Bridge 升维检视时的「假模型感」，让抹茶脆片纹理、坚果切面颗粒与外袋折痕封口贴合真实实物图，直接支撑转化。
CAP: 150000
WHY_WORTH: `Matcha Nut Crisps` 是 Scene 三大代表单品之一，也是首页 Hero 与 Scene Theater 直接切换展示的核心 SKU，重做实物还原度收益明确。
DRIVE_SYNCED: yes
SHA256: cb3c078def5627e40e6cc16f1f309a1f6dcdd6de754a1f9852d28dae47fef70d

## 重跑核心要求（供 Gemini 复核与 U1/L5 对齐）
1. 严格参照 Shopline 真实在售 `Matcha Nut Crisps` 包装袋长宽厚比例、封口压纹与真实版面重构外袋网格与 2K 贴图。
2. 重做脆片本体不规则烘焙边缘、气孔粗糙度与内嵌扁桃仁/开心果/花生真实切面形态，去除积木感。
3. 优化掰开动效（`clip_crisp_snap`）的自然脆裂节奏与碎屑微位移，支持实机直接触碰模型触发。

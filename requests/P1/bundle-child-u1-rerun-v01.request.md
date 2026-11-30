# Bundle 子模型（Hot `Child_Tray` & Cold `P2`）重跑迭代申请（对齐 U1 方向）

BASE_ASSET: sv-model/bundle/Child_Tray_v01 + SV_CHILD_COLD_P2_v01
HYPOTHESIS: 当前 Bundle 活跃子模型（Child_Tray.glb）在暖纸光棚下金属盒盖表面对比度偏暗平、折纸 SV 徽标立体高光层次不足，且沉睡子模型（SV_CHILD_COLD_P2）正交缩略图边缘留白与深金属底卡融合生硬；重做 PBR 粗糙度/倒角高光梯度与无白边透明底 Cold P2 图可显著提升首屏质感与实机触碰辨识度。
BENEFIT: 1) Hot 子模型盒盖与 6 格暖纸内衬在 4100K 光棚下清晰分阶，实机直接触碰盒盖开合（0°↔72°）与触碰单格选品的视觉反馈更明确；2) Cold P2 沉睡图去白底贴合深金属侧栏，0 WebGL 态视觉品质对齐品牌规范。
CAP: 150000
WHY_WORTH: Bundle 是首页核心展区（Home Core Showcase）与独立池页的主推转化入口，子模型直面首屏实机交互，重跑收益直接决定全站 3D 标杆水准。
DRIVE_SYNCED: yes
SHA256: 038366641a7d442a2e1ff15afb51d976f3c98a572f9f6d78c91efae3219cdbef

## 拟提交 U1 方向单建议（供 Gemini 出具 `design/model-ecosystem/bundle/U/R2/U1_bundle_child_方向单.md`）
- `DIR|B-U1-01|展示|ag|M|75000|重做 Child_Tray.glb 五阶拉丝金属材质粗糙度与 45° 倒角高光棱、强化 SV 折纸徽标蓝缝光芯与 6 格实机触碰高亮碰撞体`
- `DIR|B-U1-02|展示|ag|S|40000|重做 SV_CHILD_COLD_P2_01..06 沉睡子模型 2D 渲染图（透明通道/去生硬白边，对齐 84:16 侧栏深金属底）`

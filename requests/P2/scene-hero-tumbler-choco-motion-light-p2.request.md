# 3D 商品活跃模型（Tumbler & Choco）P2 悬浮光影高光补光与开盖检视阻尼精修申请

BASE_ASSET: prod_scene_tumbler_v01 + prod_scene_choco_v01 (SV_MPROTO_P4_01 + SV_MPROTO_P5_02R)
KIND: M-P
TIER_SCOPE: r3
HYPOTHESIS: 配合 P1 真实商品材质重修，校准点击升维悬浮态（Floating Studio Stage）的 4100K 暖白双侧轮廓补光（Rim & Fill Light）与环境反射权重，彻底消除深色金属杯盖与黑巧表面的「死黑吞光（Pitch-Black Clipping）」；同时精修 Tumbler 开盖/浮雕检视（tumbler_lid_toggle / relief_inspect）与 Choco 四幕开盒/切面透视（choco_story_act_1..4 / cutaway_toggle）的临界阻尼曲线（0 超调、<=420ms 平滑落位，?sv_motion=off 瞬时切换）。
BENEFIT: 让 P1 修复后的高光釉面、拉丝金属领口与巧克力夹心切面在 360° 拖拽旋转中呈现自然通透的物理微高光过渡，交互手感与 Hero 3D 点击升维完全对齐。
CAP: 1680000
WHY_WORTH: 若仅有 P1 贴图而缺少悬浮舞台暗部补光与阻尼校准，深色金属与黑巧在 WebGL 色调映射下仍易显暗沉；P1+P2 协同可一次性封板两款标杆单品模型。
DRIVE_SYNCED: yes
SHA256: 8a3b4630d7b3603eebafc04985347fb5eebe619a08fb8f65a84f368b6e881fe3

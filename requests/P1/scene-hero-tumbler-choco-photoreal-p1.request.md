# 3D 商品活跃模型（Tumbler & Choco）P1 真实商品几何与 2K PBR 材质还原精修申请

BASE_ASSET: prod_scene_tumbler_v01 + prod_scene_choco_v01 (SV_MPROTO_P4_01 + SV_MPROTO_P5_02R)
KIND: M-P
TIER_SCOPE: r3
HYPOTHESIS: 针对实机截屏（20.11.26 / 20.11.46 / 20.11.53 / 20.12.18）暴露的活跃 3D 模型严重偏离真实商品图与 2D 冷态海报问题（Tumbler 瓶身迷彩纹理模糊拉伸、杯盖与杯底死黑无高光；Choco 礼盒呈棕色瓦楞纸盒且 12 颗巧克力为平直低模多边形块），在不改变现有挂载接口与锚点契约的前提下执行 P1 精细度重修：1) Tumbler 重建圆润倒角高细分流形杯体、真实拉丝/哑光金属杯领、防滑硅胶底垫与清晰浮雕/挂绳结构，按真实商品 2D 海报 1:1 烘焙 2K PBR BaseColor/Roughness/Metallic/Normal 贴图；2) Choco 重建米白烫金精装天地盖礼盒、金色内衬托槽与 12 颗高细分圆润丝滑手工夹心巧克力曲面法线及可可脂半光泽 PBR 材质，确保 3D 首帧与 2D 卡片视觉一眼一致（DeltaE <= 2.0）。
BENEFIT: 彻底消除点击 2D 海报升维进入 3D 检视时的「货不对板/低模塑料感」落差，使 Tumbler 与手工夹心巧克力礼盒在首页 Scene 剧场与独立详情页达到商拍级真实材质质感，同时严格守住 Khronos glTF-Validator 0 Error / 0 Warning 与 r3->r2->r1->Cold 降级预算。
CAP: 2800000
WHY_WORTH: Tumbler 与 Choco 是首页首屏核心 3D 交互标杆单品，直接决定用户对品牌工艺与品质的第一信任度，在现有双引擎驱动底座上做 P1 几何法线与 PBR 贴图研磨投入产出比最高。
DRIVE_SYNCED: yes
SHA256: 07f834606603a44f9eff5df325e3a20e50fc249c46dc960a1805b0ec9d9ef661

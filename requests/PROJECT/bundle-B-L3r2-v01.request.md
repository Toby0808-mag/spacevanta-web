# Bundle 业务模型 B 代立项申请（打回 L3r2-A · 立项进 L3r2-B & V1/P1/P2）

PROJECT: bundle-B-L3r2-v01
GOAL: 针对 L3r2-A 打回的两大核心缺陷（1. 沉睡子模型 Cold P2 2D 映射白边平面图与深金属侧栏视觉差距过大；2. 活跃子模型 Child_Tray.glb 烘焙内胆层与动态商品卡存在双层穿模），正式立项进入 B 代 L3r2-B 重建，并同步推进 V1（构图与 DNA 权重变体）、P1（6 格单层零穿模腔体热点精细度）与 P2（0°↔72° 临界阻尼开合及入槽/移除动效精细度）。
CLASS: PRECISION
ASSET: Bundle
QUOTA_PCT: 2.4
QUOTA_TOKENS: 10080000
QUOTA_USD: 30.24
STEPS: 16
OVER_STANDARD: 是（+0.4%）
BREAKDOWN:
  1) 清理 L3r2-A 烘焙双层节点并重建 B 代 Child_Tray 单层净空 6 格腔体与五阶拉丝金属几何（lod0/1/2） ≈0.7%
  2) 重做 B 代沉睡子模型 Cold 2D 等轴测光影映射（透明通道去白边、贴合 84:16 深金属侧栏） ≈0.5%
  3) P1 热点精细度研磨（6 格独立命中体、零穿模贴图卡锚点与拖出移除反馈） ≈0.5%
  4) P2 动效与 V1 变体对比实测（0°↔72° 阻尼曲线、Cold→Hot 无缝升维及 Playwright WebGL 验收） ≈0.7%
STOP: 步数≤16 / 成本≤2.4%（1,008万 token） / L4_RESULT: PASS 且双端零穿模实机验证通过即停
DRIVE_SYNCED: yes
SHA256: 7884d1b86bb99d2bca25318191d1c13cc6161242c18fd983d33064182e78dca0

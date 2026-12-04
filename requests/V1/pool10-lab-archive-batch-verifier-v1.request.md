# V1 专项升级申请（暂不施工，待基础版全过且批准后启动）：POOL-10 公开质检档案库批号查验与生成式参数对比升级

REQUEST_ID: pool10-lab-archive-batch-verifier-v1
TYPE: V1
BASE_ASSET: page-lab
KIND: W
TIER_SCOPE: ALL
MOUNT_SLOTS:
  - data-sv-vp-slot="lab-batch-lookup"
  - data-sv-vp-slot="lab-cert-preview"
UPGRADE_DIMENSIONS:
  - Feature/Interaction: 在 `lab-batch-lookup` 槽位增设包裹批号/盒内贴码快速查验入口，输入批号直达对应 CNAS/ISO 17025/PONY 批次卡并亮显东莞英文合规覆标日期
  - Visual/Generative UI: 使用 `generative_ui` + `web-app-development` 为 `lab-cert-preview` 抽屉构建「检出限 vs 美英法规红线」静态高对比度鼠尾草绿直观标尺图（Zero-Glow、AAA ≥7:1）
  - Content/Funnel: 抽屉底部同步挂载该批号所属 Pool 的「加入我的 Box」与「同批单品直达」，缩短从信任查验到配组转化的路径
HYPOTHESIS: 将静态 PDF 摘要抽屉升级为直观的批号查验 + 法规限值对比视效，能在 5 秒内向敏感过敏源买手证明零农残与重金属达标。
BENEFIT: 在严格守住 `<=8%` 金属占比与 `var(--svd-verified-sage)` 视觉克制下，显著提高海外首单买手的信任转化效率。
CAP: 15000 tokens
WHY_WORTH: 依托已预留的 `lab-batch-lookup` 与 `lab-cert-preview` 挂载口扩展，不影响 POOL-11（`NO_VARIANT`）政策页族纯正性。
DRIVE_SYNCED: yes
SHA256: 441db1ed9af1895ddd86cb84818d4514b66cb925568b9e70ede9dd918cdd90eb

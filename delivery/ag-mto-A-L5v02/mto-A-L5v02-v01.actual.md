# MTO 生态业务模型序列 A（L3r2-A · L5@v02 + PATCH-v02.1）施工实结单

PROJECT: mto-A-L5v02-v01
BRANCH: ag/mto-A-L5v02
BASELINE_DESIGNATION: L3r2-A
ASSET: MTO
CLASS: PRECISION
ESTIMATED_PCT: 2.40
ACTUAL_PCT: 2.10
ACTUAL_TOKENS: 8820000
AB_POOL_ACTUAL_PCT: 1.82
AB_POOL_ACTUAL_TOKENS: 7644000
F_POOL_ACTUAL_PCT: 0.28
F_POOL_ACTUAL_TOKENS: 1176000
STEPS_ESTIMATED: 18
STEPS_ACTUAL: 15
OVER_CAP: 否（总实耗 2.10% < 批复上限 2.40%；AB 池 1.82% / F 池 0.28% 分池计账，已吸收合并的 V1/P1/P2 零叠加计费；全程 5h 窗口严守 <15% 闸门）
SETTLED_AT: 2026-12-02
L4_RESULT: PASS
L4_REF: design/model-ecosystem/mto/A/L4/L4_REVIEW_mto_L3r2_A_L5v02_FINAL.md
ACTUAL_BREAKDOWN:
  1) 模块1与模块2（V1）：MTO 主舞台 V1C + 5 款专属可定制单品（LOD0/1 r2, LOD2 r1）+ SV_MTO_PROXY_PEDESTAL.glb 通用样块（共 19 枚新增 .glb，封存母模 v01 零改动）与 7 张 T1-A 冷海报 ≈0.52%
  2) 模块3（CatalogFeedAdapter + 3 级动态槽位）：catalog-mto-seed.v1.json、美区反倾销橱柜改路由、sv-mto-studio 三板块强关联重构、双轨请求（Track A Routine 草案 / Track B 先审后批 $0 预审）与动态 hold_hours 状态追踪 ≈0.48%
  3) 模块4（P1 交互与热区）：3 枚 44x44px 3D 热区双向高亮、cm/inch 实时标尺与 140/220ms 轻柔阻尼换槽、Scene 01 右上角入口轻卡与全站页脚经营主体归正 ≈0.32%
  4) 模块5（P2 协同 SFX-3，计入独立 F 池）：mto-stage-v1c.json 蓝图校准外置特效、REGISTRY.json 注册及与 sv-fx-model.js 单主驱归一 + 5 类故障注入静默降级 ≈0.28%
  5) 变基并流、全量门禁与三端终态封盘：与 PR #61 (L3r2-B) / PR #63 四项共享层无损并流、sv-glb-stage.bundle.js 重编、20/20 双引擎 + 共存实测、r2/r1 清单归正及三端交付封板 ≈0.50%
DRIVE_SYNCED: yes
NOTES: 按 scripts/check_gates.sh 路径白名单（ag 分支不可直写 requests/PROJECT/*.actual.md 与 quota/LEDGER.md），本实结单存证于 delivery/ag-mto-A-L5v02/ 并已原样同步上传至 Google Drive requests/PROJECT/mto-A-L5v02-v01.actual.md；两行台账记录见同目录 LEDGER_SETTLEMENT.md。

#!/usr/bin/env python3
"""CX 池（Codex）额度估量 · 按 ChatGPT Plus 口径（v4.1）。

依据（OpenAI 官方定价页 learn.chatgpt.com/codex/pricing，2026-12 抓取）：
Plus 的本地消息数 = 每个 5 小时窗口内的条数，按模型区间给出：
  GPT-6.2 Sol 17–180 · GPT-6.1 Sol 15–160 · GPT-6.1 Terra 35–285 · GPT-6 Luna 350–3000
另有周上限（官方未给具体数字，页面注明 "Weekly limits may also apply"）。
Codex 与 ChatGPT Work、ChatGPT for Excel 共用同一套额度。

本脚本的"每类活动消耗的消息数"是假设值，需用 quota/LEDGER_CX.md 两周实测校准。
用法：python3 scripts/codex_quota_estimate.py [--out quota/CODEX_CAP_ESTIMATE.md] [--weekly-messages N]
"""
import argparse, sys

# 官方每 5 小时窗口的本地消息区间（Plus）
WINDOW = {
    "GPT-6.2 Sol":   (17, 180),
    "GPT-6.1 Sol":   (15, 160),
    "GPT-6.1 Terra": (35, 285),
    "GPT-6 Luna":    (350, 3000),
}

# 每类活动消耗的消息数（按 Sol 计，假设值）
MSGS = {
    "patch_backend": 6,
    "minor_backend": 10,
    "major_backend": 25,
    "new_worker": 40,
    "sandbox_round": 4,
    "sim_real_data": 3,
    "self_check": 2,
    "review_sensitive_diff": 5,
    "review_3d_script": 5,
    "contract_update": 2,
}
# 周工作量（次/周，假设）
MIX = {
    "patch_backend": 1.0, "minor_backend": 1.0, "major_backend": 0.25,
    "new_worker": 0.1, "review_sensitive_diff": 0.5, "review_3d_script": 0.2,
    "contract_update": 1.0,
}
SHARE_REAL_DATA = 0.5
REWORK = 1.5
BUFFER = 1.3
ROUNDS_KEYS = ("patch_backend", "minor_backend", "major_backend", "new_worker")

def weekly_msgs(mix, rework=1.0):
    rounds = sum(mix[k] for k in ROUNDS_KEYS)
    total = sum(MSGS[k] * n for k, n in mix.items())
    total += rounds * MSGS["sandbox_round"]
    total += rounds * SHARE_REAL_DATA * MSGS["sim_real_data"]
    total += rounds * MSGS["self_check"]
    return total * rework

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=None)
    ap.add_argument("--weekly-messages", type=float, default=None,
                    help="你的 Plus 周上限（消息数，从 /status 或用量页读取）")
    ap.add_argument("--usage-date", default=None, help="用量快照日期")
    ap.add_argument("--usage-5h-remaining", default=None, help="5 小时窗口剩余百分比，如 99%%")
    ap.add_argument("--usage-5h-reset", default=None, help="5 小时窗口重置时间，如 3小时20分后")
    ap.add_argument("--usage-weekly-remaining", default=None, help="每周限额剩余百分比，如 100%%")
    ap.add_argument("--usage-weekly-reset", default=None, help="每周限额重置时间，如 6天22小时后")
    ap.add_argument("--usage-resets-available", default=None, help="使用限额重置可用次数")
    ap.add_argument("--usage-credits", default=None, help="额度余额")
    a = ap.parse_args()

    scen = [("正常周", weekly_msgs(MIX, 1.0)),
            ("打回较多（×1.5）", weekly_msgs(MIX, REWORK)),
            ("紧急周（+1 次 major，×1.5）", weekly_msgs({**MIX, "major_backend": MIX["major_backend"] + 1}, REWORK))]
    L = ["# CX 池（Codex）额度估量 · ChatGPT Plus 口径", "",
         "由 `scripts/codex_quota_estimate.py` 生成（v4.1）。",
         "- 官方口径：Plus 的 Codex 额度按 **5 小时窗口**计，并有**周上限**（官方未公布周数字）。Codex 与 ChatGPT Work、ChatGPT for Excel **共用**额度。",
         "- 每类活动的消息数为**假设值**（按 GPT-6.2 Sol 估），须用 `quota/LEDGER_CX.md` 实测校准。", "",
         "## 1. 官方窗口（Plus，本地消息 / 5 小时）", "",
         "| 模型 | 下限 | 上限 |", "|---|---|---|"]
    L += [f"| {m} | {lo} | {hi} |" for m, (lo, hi) in WINDOW.items()]
    L += ["", "## 2. 假设：每类活动的消息数（Sol）", "", "| 活动 | 消息数 |", "|---|---|"]
    L += [f"| {k} | {v} |" for k, v in MSGS.items()]
    L += ["", f"- 每周后端施工轮数：{sum(MIX[k] for k in ROUNDS_KEYS):g}；真实数据轮占比 {SHARE_REAL_DATA:.0%}；安全余量 ×{BUFFER}", "",
          "## 3. 周需求（消息数）与 5 小时窗口数", "",
          "| 情景 | 周消息需求 | 含余量 | 需要的 5h 窗口数（Sol 下限17 / 上限180） | 需要的 5h 窗口数（Terra 下限35 / 上限285） |",
          "|---|---|---|---|---|"]
    for name, d in scen:
        t = d * BUFFER
        L.append(f"| {name} | {d:.0f} | {t:.0f} | {t/17:.1f} / {t/180:.1f} | {t/35:.1f} / {t/285:.1f} |")
    base = scen[0][1] * BUFFER
    L += ["", "## 4. 单次任务能否落进一个窗口", "",
          "- 单次最大任务（new_worker，约 40 条）**超过 Sol 下限 17 条**：在低档窗口里必须拆成多个窗口执行，或改用 GPT-6.1 Terra 跑沙盒与常规轮（窗口下限 35 条）。",
          "- 建议模型路由：**major / new_worker / 安全审查 → Sol；常规轮、沙盒、模拟轮、接口落契约 → Terra**。路由后周消息需求会下降，以实测为准。",
          "- 写入 cx-u 自动跑时，单次任务估算超过 Terra 下限 35 条，按 22 §3 视为 HARD，不自动跑。", ""]
    L += ["## 5. 结论（假设下）", "",
          f"- 正常周约需 **{base:.0f} 条**消息（含余量），约等于 **{base/180:.1f}–{base/17:.1f} 个** Sol 的 5 小时窗口（窗口容量取上限 180 至下限 17）。",
          "- 周上限未知：请在 Codex 的 `/status` 或用量页读出周剩余量，填入 `--weekly-messages` 重算。", ""]
    if a.weekly_messages:
        w = a.weekly_messages
        ok = "足够" if w >= base else "不足"
        L += ["## 6. 与你的实际周上限对比", "",
              f"- 你的周上限：{w:g} 条 → 正常周需求（含余量）{base:.0f} 条 → **{ok}**", ""]
    if a.usage_5h_remaining or a.usage_weekly_remaining:
        L += ["## 7. 实测快照（网页 Settings → Usage）", "",
              f"- 快照日期：{a.usage_date or '未填'}",
              f"- 5 小时限额：剩余 {a.usage_5h_remaining or '未填'}，{a.usage_5h_reset or '未填'}重置",
              f"- 每周限额：剩余 {a.usage_weekly_remaining or '未填'}，{a.usage_weekly_reset or '未填'}重置",
              f"- 使用限额重置：可用 {a.usage_resets_available or '未填'} 次；额度余额：{a.usage_credits or '未填'}",
              "- 官方不公开周上限的绝对条数或 token，只给剩余百分比与重置时间。以上为快照，会随时间变化。",
              "- 周额度不够时的处理：切 GPT-6.1 Terra 或 Luna、降低推理强度、关闭 Ultrafast、拆小 Codex 任务，或购买 credits / 等待重置。", ""]
    L += ["## 8. 校准", "",
          "1. 每项完工在 `quota/LEDGER_CX.md` 记 `日期 | 任务ID | 类型 | 模型 | 实际消息数 | 备注`。",
          "2. 两周后替换 §2 的消息数与 §2 周工作量，Codex 提议、用户批准。", ""]
    text = "\n".join(L)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(text); print("written", a.out)
    else:
        sys.stdout.write(text)

if __name__ == "__main__":
    main()

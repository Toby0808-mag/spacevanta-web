# market-festival 升级任务单（从"基础模版"到 1.0 候选）
来源：项目文档 04、04b、04c、08。我没有看到 worker 源码；以下是文档里已记录的待办，由 Antigravity 按 `docs/protocols/14` 逐项走申请流程。

## 现状（文档记录）
worker + D1（Festival_DB）+ 前台公告条第一版已交付；后端 109 项模拟测试与前台真实浏览器测试通过；Christmas 为管线试跑（空运、少量专属 + 大部分通用）。**未在真实 shipping `/deadline`、真实主题环境完整验证。**

## 任务（按优先级；每项一个 BACKEND 申请）
1. **验证基线**：Health（`ship=1`）确认表齐全、SHIP 绑定与 `/deadline` 返回 200；真实主题里公告条出现/失败回退/`?sv_season=off` 总闸。
2. **市场单一来源**：D1 `sv_markets` 与 shipping `/markets` 是两份表 → 以一份为准；`/en-sv/` 映射替换为 `/en-au/`、`/en-sg/`（header 桥接、shipping、bundle 三处）。
3. **截止日口径**：改用 shipping 的 `etaText` 与 `basis=max|typical`；前台不在 worker 里写死时效文案；`festival_overrides` 暂不做。
4. **LNY 2027 完整版**：标签同步（`festival-<id>`、`festival-only`）、自动隐藏三档（只读 → 试运行 → 执行，白名单 + 总开关，默认只读）、首页主屏版式、小窗口、商品状态实测（"URL 可打开、不可搜索、不可购买"对应哪种 Shopline 状态）、应用权限与 webhook 核对。
5. **管理页安全**：`ADMIN_KEY` 出现在 URL → 新管理路由用请求头；评估迁到 Cloudflare Access。
6. **节日清单录入**：逐项核对官方日历后录入（不在代码里写死）。

## 验收（每次变更都要）
- 全部既有测试通过 + 新增测试；管理页嵌入 JS 在真实浏览器执行（字符串拼接限制：无反引号、`${`、反斜杠）。
- 影响收款/运费的改动：先真实下单测一单（US 先行）。
- 每一步有回滚：开关变量、L0、`?sv_season=off`。

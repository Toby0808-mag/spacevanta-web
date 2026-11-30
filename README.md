# SpaceVanta

暖纸之上，一条冷色接缝。本仓库是 SpaceVanta 的工程仓库：Shopline 主题、3D 资产（含智能模型）、软特效、Cloudflare Workers，以及协作协议。

## 角色
| 角色 | 职责 |
|---|---|
| 用户 | 唯一批准人（`gov/`） |
| Gemini | 设计大脑：L1–L5、复核申请、U1 方向单；不施工 |
| Antigravity | **工程施工总方**：网页、3D、软特效、智能模型、Cloudflare/后端 |
| Cursor | 辅助；算力不足时按 TRACK 范围接管 |

施工只按 `design/<类别>/<事项>/L5/vNN`；L5 不可变，是唯一路线。

## 目录
```
design/<类别>/<事项>/{L3,L4,L5,U}/   设计交付镜像（施工方只读）
design/PALETTE.json  BRAND_TERMS.json
requests/{V1,V2,P1,P2,POSS,BACKEND}/ 申请 / 复核 / 批准
protected-data.json                  受保护的现有源数据
web/  assets/3d/{products,ecosystem,smart}/
workers/  contracts/                 Cloudflare 与后端（Antigravity）；登记 workers/REGISTRY.md，契约 contracts/ENDPOINTS.md
links/LINKS.md  deferred/<id>/       worker/模型调用的连接登记；未开放项经批准后的专项区域
model-gate.json  web-paths.json       模型技术闸配置；固定路径配置（gov 维护）
track/  verify/{ag,cu}/  change/
learning/  delivery/  code-checklist/
u-runs/{ag,cu}/                      U 系列自动运行产出（沙箱）
docs/protocols/  docs/brand/
```
类别：`theme` · `model-product` · `model-ecosystem` · `smart-model` · `softfx` · `cloudflare`。

## 工作方式
- 分支前缀：`ag/ cu/ ag-u/ cu-u/ design/ gov/`；PR 标题 `L5@vNN`。
- CI `scripts/check_gates.sh` 强制：路径所有权、L5 不可变、申请与批准链、受保护数据、token 限额与空转闸、记录闸。
- 合入需用户"批准合入"。

## 文档
从 [`docs/README.md`](docs/README.md) 开始。

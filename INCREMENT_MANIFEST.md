# 增量清单 · check_gates 替换包（v4.4）

BASE: gov/v42 + Theme v2 增量（GitHub 版）· HEAD: gov/v42 + theme + check_gates v4.4

新增 4 / 替换 1 / 删除 2

## 一、替换（REPLACE）
- `scripts/check_gates.sh`  sha256=c13114e5b1ee406ee8e468d7aa75e1fbe186593d59c39f50fedcf76ffc9c070e  （hex 旧 WARN 块 → `hex_gate.py` 硬拦截；STRICT_HEX 废除）

## 二、新增（NEW）
- `scripts/hex_gate.py`  sha256=c36c3046b9c19b95a11d075612c4e87539f9543c5d51bf6d659897142748727b  （白名单 hex 闸门：代码路径零裸 hex、零纯白、零 HK$；调色板源只能用 PALETTE_v*.json 登记的 hex）
- `docs/brand/_deprecated/SpaceVanta_DNA搭配色与全局色调搭配_v1.0.md`  sha256=fa35b5d23d2f254aff42c87f2180aff312f85603a1bbf0c15d085ac4df21159b  （由原位置移入留档）
- `docs/brand/_deprecated/SpaceVanta_DNA与全局色调_延伸差异化_v1.1.md`  sha256=b8456e0c488fd3499dea199442277ff151ebdf5d72d3c3f89a40547a236d6f43  （由原位置移入留档）
- `docs/brand/_deprecated/README.md`  sha256=3d7cadbcee0ee4edb53b6b37c331bfb7981b6253ef3e282b14a8d21b27a39fb4  （废除说明与替代关系）

## 三、删除（DELETE）
- `docs/brand/SpaceVanta_DNA搭配色与全局色调搭配_v1.0.md`（已移入 `_deprecated/`，原位置删除）
- `docs/brand/SpaceVanta_DNA与全局色调_延伸差异化_v1.1.md`（已移入 `_deprecated/`，原位置删除）

## 四、分支路由（check_gates.sh 实际权限）
| 文件 | 分支 | 角色 | 依据 |
|---|---|---|---|
| `scripts/check_gates.sh`、`scripts/hex_gate.py` | `gov/*` | gov（用户） | allowed(): gov → `scripts/*` |
| `docs/brand/**` | `gov/*` 或 `design/*` | gov / design | gov → `docs/*`；design → `docs/brand/*` |

## 五、行为变化（需知）
- 旧：代码路径新增 hex 仅 WARN（STRICT_HEX=1 才失败）。新：代码路径新增 hex 一律 FAIL。
- 旧：`web/public/sv-dna/dna.css` 豁免。新：豁免已删除（DNA 废除，无此文件）。
- 新：`design/`、`docs/`、`.agent/`、`scripts/` 不检查 hex（文档与设计侧可描述色值）；调色板源文件（PALETTE_v*.json、sv-palette*.css）只允许 PALETTE_v*.json 登记过的 hex。
- 新：`#FFF`/`#FFFFFF` 在代码路径与调色板源中硬拦截；`HK$` 在代码路径硬拦截。
- 注意：仓库内已有旧代码中的 hex 不会被追溯（只检查本次新增行）。若要全量清理，需单独立项。

## 六、已验证的本地用例（hex_gate.py，临时仓库）
| 用例 | 路径 | 新增内容 | 结果 |
|---|---|---|---|
| H1 | web/x.css | `color: #252321;` | FAIL（裸 hex） |
| H2 | web/x.css | `color: var(--sv-ink);` | OK |
| H3 | 调色板 css | `#123456`（未登记） | FAIL（未登记 hex） |
| H4 | 调色板 css | `#5A544E`（已登记） | OK |
| H5 | web/x.js | `"#FFFFFF"` | FAIL（裸 hex + 纯白） |
| H6 | docs/x.md | `#FFFFFF`（文档示例） | OK |
| H7 | web/x.js | `"HK$100"` | FAIL（HK$） |
| H8 | 调色板 css | `#FFF` | FAIL（纯白 + 未登记） |

未在真实 CI 上运行；CI 结果以 GitHub PR 为准。

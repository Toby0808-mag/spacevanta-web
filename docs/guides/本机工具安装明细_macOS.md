# 本机工具安装明细（macOS · 2026-12-02）

目的：给 17 协议的 T03/T04/T07/T08 提供运行环境。这些**不是内置工具**，需要装在你本机（Antigravity/Cursor 在你电脑上调用）。当前状态：**全部未装**。
说明：我没有联网核对各工具的最新版本号，下面只写"稳定版/官方来源"，装完用 §4 的命令自检；某条命令报错时把报错发我，我来修正。**所有安装只从官方来源下载。**

## 1. 先装的基础（必装）
| 工具 | 安装（macOS，Homebrew） | 自检 |
|---|---|---|
| Node.js（LTS，含 npm） | `brew install node` | `node -v`、`npm -v` |
| Git | `brew install git` | `git --version` |
若没有 Homebrew，先到 brew.sh 按官网一行命令安装。装完**关闭并重开终端/IDE**，让 PATH 生效。

## 2. 按优先级安装
### 必装（先装这些就能跑 L3 实测与 worker 沙盒）
| 编号 | 工具 | 安装命令（macOS 终端执行） | 用途 |
|---|---|---|---|
| T04/T05 | Playwright + 浏览器 | `npm install --global playwright` → `npx playwright install chromium webkit` | 真实浏览器自动化、CPU/网络节流、测 FPS/CLS/LCP/INP；WebKit 近似 Safari |
| T03 | glTF-Transform CLI | `npm install --global @gltf-transform/cli` | .glb 检查、优化、压缩（含 meshopt/Draco，一般无需另装） |
| T03 | glTF-Validator | `npm install --global gltf-validator` | .glb 官方校验（若该包无命令行入口，改用 GitHub `KhronosGroup/glTF-Validator` Releases 的官方二进制） |
| T07 | Wrangler | `npm install --global wrangler` | worker 本地沙盒（`wrangler dev --local`，本地 D1） |

### 选装（需要时再装）
| 编号 | 工具 | 安装（macOS） | 何时需要 |
|---|---|---|---|
| T08 | Blender（无头导出） | `brew install --cask blender` | 要新建/修改网格再导出 .glb 时；只做优化压缩用不到 |
| T08 | KTX-Software（`toktx`，KTX2 贴图） | 官方 Releases 安装包（GitHub：KhronosGroup/KTX-Software） | 只有要把贴图压成 KTX2 时 |

## 3. 真机测试（T05，不能靠安装替代）
- Playwright 的 WebKit 与 iOS Safari **相近但不等同**；iOS/Android 的最终确认要在**真机**上看一遍。
- iPhone：用 Safari 打开测试页；要看控制台/性能，Mac 上用 Safari「开发」菜单连接（需 Mac）。
- Android：开启开发者选项 + USB 调试，电脑 Chrome 打开 `chrome://inspect` 连接。
- 桌面 Safari 与 iPhone 的 Safari 远程调试都在你的 Mac 上完成。

## 4. 安装后自检（逐条执行，全部有版本号输出即通过）
```
node -v
npm -v
git --version
npx playwright --version
gltf-transform --version
wrangler --version
```
选装的：
- Blender：`/Applications/Blender.app/Contents/MacOS/Blender -b --version`
- `toktx --version`

## 5. 安全与使用约定（写进协议时会同步）
- **不要把 Cloudflare 登录凭据交给施工方的 agent**：`wrangler dev --local` 不需要登录；`wrangler login`、`wrangler deploy` 与任何对生产 D1/KV 的写操作都由**你**执行（14 §1）。
- 沙盒只用本地数据（`.wrangler/` 本地状态），**不连生产库**。
- 工具装好后告诉施工方哪些可用；**没装的工具在 17 的调用表里一律视为"不可用"**，agent 不得自行安装其他替代品（需要新增走立项）。
- Node 包全局安装可能需要管理员权限或 npm 前缀配置；如遇 `EACCES` 报错，把报错发我。

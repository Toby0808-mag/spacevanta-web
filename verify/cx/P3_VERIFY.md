# Verify · Bundle B L5v03 · P3 R1

日期：2026-12-06 至 2026-12-07。输入：L5v03 runtime/engineering pack 与 Bundle B GLB ZIP。基线 branch `main` 与 `cx-p3/bundle-B-L5v03` 初始对比 identical，commit `d9f29f2904cc92796f9d493cdaba0802cdf4b26f`。

## 运行环境与结果

- 本地基线服务：`node /tmp/p3_bundle_engineering/web/public/sv-bundle/serve-baseline.mjs --port 4173`
- URL：`http://127.0.0.1:4173/web/public/sv-bundle/bundle-l5v03-baseline.html?elevate=1`
- Mobile：Chrome 158，375×812，DPR 1.5，CPU 1×。Driver 在渲染前报告 `mobile_render_budget_exceeded`：drawCalls estimate 39，triangles 2,494，maxTextureDimension 256，dpr 1.5，`preflight: true`。退到 2D 后页面仍显示 5/6 slots、8% saving 与 bay 状态。评分 D2-2b 为 0（drawcalls超预算）。
- Desktop steady idle：1280×800，DPR 1，CPU 1×；预热后 3,000ms：Long Task 0 次/0ms；layout shift 0 条/CLS 0。
- Desktop RAF diagnostic：1920×1080，DPR 1、CPU 1×、3,000ms：90 intervals，avg 29.67、p5 29.41、min 14.84fps。近 30Hz 锁帧，不能用来判断代码帧率。
- GPU backend：WebGL renderer string 未能从页面上下文读取；是否代理/远程会话未知。按性能 addendum，缺字段的性能数据不作为有效验收分。
- Console：无 JS console errors；有 1 条浏览器 issue（form field id/name）。5 类故障注入未完成。
- Network：27 requests；全部为 `127.0.0.1:4173` 或本机 origin 的 blob，没有外部 CDN。
- CLS 与 steady Long Task 为局部诊断窗数据，未声明全面性能基线通过。

## GLB 资源验证

四个候选均通过 `gltf-transform validate`：每个 0 errors、0 warnings、0 infos、0 hints。去重后对 `prune` 使用 keep-leaves，以保护空节点锚点；节点数/名称 100% 保持。scene bbox 保持不变。输出 checksum 见 `p3/bundle-B-L5v03/P3_ASSET_SHA256SUMS.txt`。合计 609,856 B → 554,144 B，降 9.14%，不满足 30% 目标。

## 文件

- Baseline desktop/mobile：`screenshots/baseline-desktop-1280x800.png`、`screenshots/baseline-mobile-375x812.png`
- Patched desktop/mobile：`screenshots/desktop-1280x800.png`、`screenshots/desktop-1920x1080.png`、`screenshots/mobile-375x812-dpr1.5.png`
- 代码只在 unified patch 中；测试使用隔离临时目录，原始 GLB、源码、清单与冻结文件未写入。

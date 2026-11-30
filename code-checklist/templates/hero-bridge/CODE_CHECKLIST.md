# Antigravity 代码清单：模板「hero-bridge」内部代码

PULLED_SHA: d61b1fc07741637eef7d89fd3a9319b7b4b26c10
UPDATED_AT: 2026-11-29 06:13
UPDATED_BY: ag/hero-bridge-L5v04

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/hero-bridge-L5v03|web/sections/hero-bridge/|8b15969b7f|2026-11-28 22:53|DONE
LOCK|ag/hero-bridge-L5v03|web/templates/hero-bridge.json|8b15969b7f|2026-11-28 22:53|DONE
LOCK|ag/hero-bridge-L5v04|web/sections/hero-bridge/|d61b1fc077|2026-11-29 06:12|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|web/public/hero-bridge/cert-preview.webp|dea6b2b6b81b|249de33|L5@v04|ag
FILE|web/public/hero-bridge/cert-thumb.webp|2c67a3e4d345|249de33|L5@v04|ag
FILE|web/public/hero-bridge/film-poster.webp|4a846f318cb3|249de33|L5@v04|ag
FILE|web/public/hero-bridge/macro-poster.webp|c94ef93fb80b|249de33|L5@v04|ag
FILE|web/public/hero-bridge/planb-still-16x10.webp|e915051275d5|249de33|L5@v04|ag
FILE|web/public/hero-bridge/planb-still-4x3.webp|77738279ce53|249de33|L5@v04|ag
FILE|web/public/hero-bridge/storage-still.webp|f77a653c9204|249de33|L5@v04|ag
FILE|web/sections/hero-bridge/hero-bridge.css|c09260955b22|81ef5ef|L5@v04|ag
FILE|web/sections/hero-bridge/hero-bridge.html|63e221ecbd1d|81ef5ef|L5@v04|ag
FILE|web/sections/hero-bridge/hero-bridge.js|bd6aa5c75a23|81ef5ef|L5@v04|ag
FILE|web/templates/hero-bridge.json|7e90c9360d24|249de33|L5@v04|ag
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-11-28 22:57|ag/hero-bridge-L5v03|L5@v03|A:web/public/hero-bridge/cert-preview.webp A:web/public/hero-bridge/cert-thumb.webp A:web/public/hero-bridge/film-poster.webp A:web/public/hero-bridge/macro-poster.webp A:web/public/hero-bridge/planb-still-16x10.webp A:web/public/hero-bridge/planb-still-4x3.webp A:web/public/hero-bridge/storage-still.webp A:web/sections/hero-bridge/hero-bridge.css A:web/sections/hero-bridge/hero-bridge.html A:web/sections/hero-bridge/hero-bridge.js A:web/templates/hero-bridge.json
CHG|2026-11-29 06:13|ag/hero-bridge-L5v04|L5@v04|M:web/sections/hero-bridge/hero-bridge.css M:web/sections/hero-bridge/hero-bridge.html M:web/sections/hero-bridge/hero-bridge.js
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/hero-bridge-L5v03|8b15969b7f|2026-11-28 22:53|无重叠
PULL|ag/hero-bridge-L5v04|d61b1fc077|2026-11-29 06:12|重叠3个文件
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
DEP|home-core-showcase|web/sections/home-core-showcase/home-core-showcase.html#home-core-showcase|8b15969b7ff51850c07801c6c492b502b7715a71|2026-11-28 22:57
DEP|home-core-showcase|web/sections/home-core-showcase/home-core-showcase.html|d61b1fc07741637eef7d89fd3a9319b7b4b26c10|2026-11-29 07:49
DEP|sv-catalog-shelf|web/sections/sv-catalog-shelf/sv-catalog-shelf.html|da6632c1585d5657f027058a28519be991eedc23|2026-11-29 22:24
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
<!-- /SOURCES -->

## 7. 异常与人工备注

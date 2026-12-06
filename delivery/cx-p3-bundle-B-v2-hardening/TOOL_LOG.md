# Tool Log · cx-p3/bundle-B-L5v03

## Source and branch

- GitHub repository `Toby0808-mag/spacevanta-web`; P3 branch initially matched `main` exactly at `d9f29f2904cc92796f9d493cdaba0802cdf4b26f`.
- Baseline file blob SHAs fetched from `main`:
  - `web/public/sv-bundle/sv-bundle-unified-driver.mjs`: `f9c1e6a7425b4e6b2aec8de5b60defbaa747bdab61e6a9f3dbcce26c0aa86f88`
  - `web/public/sv-bundle/sv-bundle-unified-driver.bundle.js`: `938863d56ac0b53c89549750df9f8456ce53ac4c39ced2ba8aa26c04d0348372`
  - `web/public/sv-bundle/sv-bundle-p2-app.js`: `a86cad5bb145db295c1fb380d634fa055c49f3f85888bb8ec2fbe58e4be23c42`

## Commands and instrumentation

- `CMD: node --check ...` — source module, bundled runtime, and application JS syntax checks.
- `CMD: gltf-transform dedup <input> <temp>` — deduplicate repeated GLB resources.
- `CMD: gltf-transform prune <temp> <output> --keep-leaves true` — prune while preserving empty leaf nodes that are functional anchors.
- `CMD: gltf-transform validate <output>` — 4/4 outputs: 0 errors, warnings, infos, hints.
- Small GLB JSON-chunk comparison — node name/count check: LOD0 28/28, LOD1 29/29, LOD2 29/29, sachet 3/3; scene bounding boxes unchanged.
- `CMD: shasum -a 256 <patch-or-asset>` — patch and GLB checksum listing.
- `CMD: Chrome DevTools MCP` — mobile budget fallback, desktop RAF diagnostic, steady-state PerformanceObserver Long Task window, layout-shift observer, console and network requests, screenshots.
- Playwright Chromium launch was attempted earlier and exited unexpectedly; DevTools MCP used for local browser observation. This is not an additional performance environment.

## Performance environment fields

Chrome `158.0.0.0`; mobile viewport `375×812`, DPR `1.5`, CPU throttle `1×`; desktop windows `1920×1080` and `1280×800`, DPR `1`, CPU throttle `1×`. GPU renderer string unavailable in page context. Remote/proxy session status unknown. Therefore RAF and Long Task data are diagnostic only and do not qualify as a complete protocol baseline. ANGLE Metal denotes a GPU backend; this run did not verify that string and does not classify rendering as CPU.

## Explicitly not performed

- `CMD: google_drive_upload_file` — uploaded review-only ZIP to the L5v03 `Codex_P3_R1_REVIEW_ONLY` folder; Drive file ID `1wng3vnsRuKZMZe53dzsihdFgQtutU7xB`; final SHA-256 is recorded in `交付元数据/UPLOAD_SOURCE.md`.
- `CMD: google_drive_get_file_metadata + google_drive_list_folder` — verified the final archive title, ZIP MIME type, and review-only destination parent after the last in-place update.
- No production directory write, merge, deployment, or direct model replacement.
- No `MODEL_MANIFEST.json` update.
- No KTX2 output, because the current bundle runtime has no connected KTX2 loader/transcoder.
- No position quantization or bevel topology edits.
- No complete 36/24fps injection suite, five-round dispose leak check, Worker-failure injection, INP measurement, or Gemini submission.

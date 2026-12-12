# Step 2B · Layout and interface contract

Baseline `fb8cad73df4dcf46b24fc063b693d746854c1163`. Integration target `ag/theme-v2-bedrock-deep`.

## Route B-Lite

- `SVModelSpaceSource.projectAnchors()` returns a read-only array of frozen `{name, x, y}` values from the mounted GLB’s `HS_*` nodes. The coordinates are normalized to the canvas, with origin at top left. Off-canvas values may fall outside 0–1. The empty frozen array is the static fallback when the renderer is unavailable.
- `SVModelSpaceSource.setFocalBias(x, y)` accepts a signed offset in units of stage width. Positive values move the subject right and down. The vector is capped at 0.12, settles in 320 ms at critical damping, and jumps directly in reduced-motion mode. It returns `false` when the renderer or required anchors are unavailable. The projection shift preserves FOV.
- `sv:model-space:anchors` bubbles from the model host after the renderer detects an anchor coordinate or stage-size change. Its detail is `{anchors, width, height}`. Consumers can use the current snapshot without scheduling animation or writing to the canvas. The shell opts into DOM updates while an Info card is open.

## Atelier shell

- `sv-atelier-shell.js` mounts the toolbar in `data-sv-slot="--slot-whisper-right"` after `sv:model-space:ascended` or `sv:model-space:fallback`. Desktop places the toolbar on the right. Mobile places it between the 47dvh stage and the operating panel, above the 62px Z1 bar.
- `sv:atelier:tab` bubbles with `{tab}`. Bundle keys are `box`, `catalog` and `privilege`. MTO keys are `stage`, `configure` and `specs`. Tabs reuse the existing mechanism, stage, and form handlers. The 2D control remains independent.
- `sv:capsule:drag-active` controls shell opacity. The Z1 bar retains full opacity. `sv:model-space:retreated` clears the shell selection and optical focus.
- `data-sv-atelier-companion` renders slot 07 separately from the paid tray. Bundle uses `/privilege/hub`, `/privilege/preselect` and the existing session claim handoff. Option A pricing and evaluation use the existing runtime. The Canada slot accepts explicitly non-food, unlocked hardware from the market response. The user can select an eligible Sea alternative in place of an Air-only gift.

## Paper field and Vision

- The paper field uses `--sv-paper-grid` (2480px), `--sv-paper-pool`, `--sv-paper-contact`, `--sv-paper-bevel`, `--sv-paper-wave` and the four `--sv-glass-*-depth` presets. The State 0 stage reserves a CSS grid block for poster, WebGL and 2.5D content.
- Vision retains `[data-sv-capsule="vision"]` and `[data-sv-vision-portal-trigger]`. The unchanged host resolves the trigger after `SVCapsuleHost.ownsVisionTrigger` is available. The Privilege portal follows the primary CTA. Content and early-coordinate timing stay with Step 2C.

## Step 2C diagnostic handoff

See the five-route 4x readings in `step2b_layout_interface_summary.json`. Recordings are local Sline and Chrome diagnostics. Step 2C owns the inherited 4x first-paint tails, Vision early-coordinate timing and the formal Shopline archive.

| Route | Max sampled 4x p95 | Rows with post-FCP tasks >50ms |
| --- | ---: | ---: |
| `/pages/mto` | 152 ms | 2/3 |
| `/pages/bundles` | 48 ms | 1/3 |
| `/products/wall-niche-display-cabinet` | 72 ms | 1/3 |
| `/cart` | 64 ms | 0/3 |
| `/` | 136 ms | 1/3 |

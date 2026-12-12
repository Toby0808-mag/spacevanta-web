# Step 2B · Layout and interface contract

Baseline `fb8cad73df4dcf46b24fc063b693d746854c1163`. Integration target `ag/theme-v2-bedrock-deep`.

## Route B-Lite

- `SVModelSpaceSource.projectAnchors()` returns a read-only array of frozen `{name, x, y}` values from the mounted GLB’s `HS_*` nodes. The coordinates are normalized to the canvas, with origin at top left. Off-canvas values may fall outside 0–1. The empty frozen array is the static fallback when the renderer is unavailable.
- `SVModelSpaceSource.setFocalBias(x, y)` accepts a signed offset in units of stage width. Positive values move the subject right and down. The vector is capped at 0.12, settles in 320 ms at critical damping, and jumps directly in reduced-motion mode. It returns `false` when the renderer or required anchors are unavailable. The projection shift preserves FOV.
- `sv:model-space:anchors` bubbles from the model host after the renderer detects an anchor coordinate or stage-size change. Its detail is `{anchors, width, height}`. Consumers can use the current snapshot without scheduling animation or writing to the canvas. The shell updates its DOM marker while the visible Specs or an eligible Bundle Info pane is open.

## Atelier shell

- `sv-atelier-shell.js` mounts the toolbar in `data-sv-slot="--slot-whisper-right"` after `sv:model-space:ascended` or `sv:model-space:fallback`. Desktop places the toolbar above a single right operating pane. Desktop studio panes are capped at 468px. Mobile puts the toolbar between the stage and the scrollable operations, leaving 16px above the 62px Z1 bar. At 2560px and above the dialog uses a 74px Z1 bar and a fixed header and toolbar preset.
- `sv:atelier:tab` bubbles with `{tab}`. Bundle keys are `box`, `catalog` and `privilege`. MTO keys are `stage`, `configure` and `specs`. Tabs reuse the existing mechanism, stage, and form handlers. The 2D control remains independent.
- `sv:capsule:drag-active` controls shell opacity. The Z1 bar retains full opacity. `sv:model-space:retreated` clears the shell selection and optical focus.
- `data-sv-atelier-companion` renders slot 07 separately from the paid tray. Bundle uses `/privilege/hub`, `/privilege/preselect` and the existing session claim handoff. Option A pricing and evaluation use the existing runtime. The Canada slot accepts explicitly non-food, unlocked hardware from the market response. The user can select an eligible Sea alternative in place of an Air-only gift using a native radio group with paper styling. The Box tab lists paid slots 01–06. Empty slots activate and focus the Catalog tab. Slot 07 shows progress and stays independent of those paid slots.

## Paper field and Vision

- The paper field uses `--sv-paper-grid` (2480px), `--sv-paper-pool`, `--sv-paper-falloff`, `--sv-paper-contact`, `--sv-paper-bevel`, `--sv-paper-wave` and the four `--sv-glass-*-depth` presets. The stage uses a CSS grid block shared by the poster, WebGL and 2.5D content. Cart 4B, Policy and Z1 retain their static paint treatment.
- MTO uploads the four foreground cards ahead of optional atlas tiles. Its overview draws the existing checksum-pinned Wall Niche LOD2 mesh. The preview presents the stock photo or theme-hosted 4000K fallback for each of the four cards. The hero and front atlas remain GPU-managed across rehosts.
- On MTO, the Stage rail chooses a specimen/track. Configure holds the actions and request controls. Specs uses the same operating pane. The bespoke request has one solid submit control in Z1.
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

## Step 2B-R1 review

R1 continues the `4a4ca15` review candidate on `ag/theme-v2-bedrock-deep-step2b-r1`. Browser evidence comes from the Sline simulator rendering the production theme files. Optional Privilege endpoints use local response fixtures. The image checks exercise theme-hosted fallback assets as well as the MTO texture uploads. Review the accompanying commit-linked receipt for current gates and 1x measurements before signing off.

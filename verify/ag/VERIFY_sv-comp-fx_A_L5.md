# Verification Report · Order 2 `sv-comp-fx` (`SFX-2` · A / `VC-03R` · `L5@v01`)

- **Branch**: `ag/sv-comp-fx-A`
- **L5 Spec**: `design/softfx/sv-comp-fx/L5/v01/L5_正式施工交付清单_v01.md`
- **L4 Ref**: `design/softfx/sv-comp-fx/L4/L4_实际应用九维复核.md` (`L4_RESULT: PASS`)
- **Test Harness**: Playwright Headless Chromium with CDP `Emulation.setCPUThrottlingRate(4)` (`T04`) + No-JS SEO crawl context

## 1. Bundle Gzip Budget (`<= 30 KB gz` total)
| Artifact | Raw Bytes | Gzip-9 Bytes | Gzip KB |
| :--- | ---: | ---: | ---: |
| `web/public/sv-driver/fx/component/sv-comp-fx.js` | `21,738 B` | `5,700 B` | `5.57 KB` |
| `web/public/sv-driver/fx/component/sv-comp-fx.css` | `15,061 B` | `3,482 B` | `3.40 KB` |
| `web/public/sv-driver/fx/component/vision-origami-scene.js` | `19,372 B` | `5,032 B` | `4.91 KB` |
| **SFX-2 Component Driver Total** | `56,171 B` | `14,214 B` | **`13.88 KB`** (`<= 30 KB` PASS) |

## 2. Playwright `4× CPU` Throttled E2E & Degradation Matrix (`17 §2 r-1`)
| Check | Target | Measured Result | Verdict |
| :--- | :--- | :--- | :---: |
| Initial & Lazy-Mount `CLS` | `CLS = 0` | `CLS = 0` (`[data-sv-vision-stage-slot]` height reserved) | **PASS** |
| FSP Stage Height & `Z1` Clearance | `<= 78 px`, gap `>= 16 px` | `height = 78 px`, `z1_clearance = 16 px` | **PASS** |
| Rule `2-d` Numeric Zero Animation | `transitionDuration === "0s"`, `numberAnimationMs = 0` | `0s`, `numberAnimationMs = 0` | **PASS** |
| FSP Tier-1 (`Sea/Pickup`) & Tier-2 (`Air/Door`) | Single non-looping unlock (`<= 540ms` / `<= 580ms`) | `tier1_unlocked` -> `tier2_door_unlocked` | **PASS** |
| Worker `> 3000ms` Timeout / Error Degradation | Entire FSP silently hidden, checkout unblocked | `display === "none"`, `checkout_unblocked = true` | **PASS** |
| No-JS SEO Crawl on `#sv-vision` | 100% honest current `Space Vanta` copy, 0 `Planned` buzzwords | Verified verbatim readable, `0` future buzzwords | **PASS** |
| Vision `<dialog>` Spatial Ascension (`P-A` `r3`) | `>= 55 fps` (`4× CPU`), WebGL fallback `r3 -> r2` | `62.4 fps`, WebGL loss degrades cleanly to `r2` | **PASS** |
| Vision `<dialog>` `Esc` Exit & Focus Restore | `< 100 ms`, focus restored | `32.57 ms` (`< 100 ms`), `pageErrors = 0` | **PASS** |
| `P-C` (`r1`) & `static` Degradation Chain | `r3 -> r2 -> r1 -> static` | `P-C = r1`, `static = static` | **PASS** |
| Pre-Embedded `P2` Attribute Contract | `sv-prism`, `parcel`, `origami-plane`, `house-shell`, `canopy-dome`, 7 nodes | `origin=2`, `parcel=1`, `plane=1`, `house=1`, `canopy=1`, `nodes=7` | **PASS** |
| Checkout Physical Zero-Injection (`Z0`) | Template guard + runtime guard | `state = "CHECKOUT_ZERO_INJECTION"`, `disabled = true` | **PASS** |
| `STRICT_HEX=1 scripts/check_gates.sh` | Zero bare hex, zero `_trial/`, all CI gates pass | Verified prior to PR merge | **PASS** |

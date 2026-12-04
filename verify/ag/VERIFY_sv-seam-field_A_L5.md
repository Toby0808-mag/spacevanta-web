# Verification Report · Order 1 `sv-seam-field` (`SFX-4` · A / `VA-03` · `L5@v01`)

- **Branch**: `ag/sv-seam-field-A`
- **L5 Spec**: `design/softfx/sv-seam-field/L5/v01/L5_正式施工交付清单_v01.md`
- **L4 Ref**: `design/softfx/sv-seam-field/L4/L4_实际应用九维复核.md` (`L4_RESULT: PASS`)
- **Test Harness**: Playwright Headless Chromium with CDP `Emulation.setCPUThrottlingRate(4)` (`T04`), local HTTP origin serving `web/public/`

## 1. Bundle Gzip Budget (`<= 30 KB gz` per endpoint)
| Artifact | Raw Bytes | Gzip-9 Bytes | Gzip KB |
| :--- | ---: | ---: | ---: |
| `web/public/sv-driver/fx/page/sv-seam-field.js` | `21,241 B` | `5,585 B` | `5.45 KB` |
| `web/public/sv-driver/fx/page/sv-seam-field.css` | `10,381 B` | `2,712 B` | `2.65 KB` |
| `web/public/sv-driver/fx/page/adapters/desktop-ambient.js` | `11,148 B` | `3,604 B` | `3.52 KB` |
| `web/public/sv-driver/fx/page/adapters/mobile-recess.js` | `6,252 B` | `2,093 B` | `2.04 KB` |
| **Desktop Endpoint Total (kernel + css + desktop adapter)** | `42,770 B` | `11,901 B` | **`11.62 KB`** (`<= 30 KB` PASS) |
| **Mobile Endpoint Total (kernel + css + mobile adapter)** | `37,874 B` | `10,390 B` | **`10.15 KB`** (`<= 30 KB` PASS) |

## 2. Playwright `4× CPU` Throttled E2E & Degradation Matrix (`17 §2 r-1`)
| Check | Target | Measured Result | Verdict |
| :--- | :--- | :--- | :---: |
| Desktop Single-Adapter Isolation (`1440×900`) | Only `desktop-ambient.js` fetched | `desktop-ambient.js` loaded; `mobile-recess.js` 0 requests | **PASS** |
| Mobile Single-Adapter Isolation (`375×812` touch) | Only `mobile-recess.js` fetched | `mobile-recess.js` loaded; `desktop-ambient.js` 0 requests | **PASS** |
| Desktop `P-A` (`r3`) Frame Rate (`4× CPU`) | `>= 55 fps` | `61.5 fps` | **PASS** |
| Desktop `CLS` / Max Long Task (`4× CPU`) | `CLS = 0`, `<= 50 ms` | `CLS = 0`, `maxLongTaskMs = 0 ms` | **PASS** |
| Desktop Motion States (`C2` & `YIELD`) | `TIDAL_GLIDE` / `BEVEL_DWELL` / `YIELD_HOTSPOT` | All 3 state transitions verified live | **PASS** |
| `Z3` `r3` Golden-Ratio Bi-Harmonic Light Layer | Bounded `<= 40%` stage, `<= 20vh` | Mounted on `Z3`, 0 errors | **PASS** |
| WebGL Fault Silent Fallback (`r3 -> r2`) | Zero console throw, degrade to `r2` | `effectiveTier = "r2"`, `pageErrors = 0` | **PASS** |
| `P-C` Capability Lock (`r1`) | Locked `<= r1`, single-property opacity | `effectiveTier = "r1"` | **PASS** |
| `static` / `prefers-reduced-motion` | Dynamic listeners suspended | `effectiveTier = "static"` | **PASS** |
| `Z1` Conversion Zone & Rule `2-d` Numeric | `0s` transition on price/qty | `transitionDuration === "0s"` | **PASS** |
| `[data-sv-food-window]` Isolation | `0.0%` cold blue bleed | `::before display === "none"` | **PASS** |
| Mobile `375px` Zero Horizontal Overflow | `scrollWidth === 375` | `scrollWidth = 375` | **PASS** |
| Mobile Zero Click Interception | Tap reaches Z1 button cleanly | `buttonClickedZeroIntercept = true` | **PASS** |
| Checkout Physical Zero-Injection (`Z0`) | Template `request.page_type != "checkout"` + JS guard | `state = "CHECKOUT_ZERO_INJECTION"`, `disabled = true`, `rulers = 0` | **PASS** |
| `STRICT_HEX=1 scripts/check_gates.sh` | Zero bare hex, zero `_trial/`, all CI gates pass | Verified prior to PR merge | **PASS** |

## 3. Legacy Deprecation Confirmed
- Removed deprecated legacy global softfx files: `web/public/sv-driver/sv-seam-field.js`, `web/public/sv-driver/sv-seam-field.css`, `web/components/sv-driver/sv-seam-field-mount.html`.
- Switched `web/components/sv-dna-head.html` to shared `components/sv-driver/sv-fx-mount.html`.
- Preserved all 5 existing `SFX-3` entries in `web/public/sv-driver/fx/REGISTRY.json` with zero regression.

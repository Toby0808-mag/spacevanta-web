# VERIFY_trust-system_v01.md

- **Branch**: `ag/trust-system-L5v01`
- **Modules**: `sv_trust_hub_v01` (`L5@v01`) + `sv_policy_care_doc_v01` (`L5@v01` · `NO_VARIANT`) + `sv_trust_kit_v01` (`L5@v01` · `NO_VARIANT`)
- **Date**: 2026-12-01
- **Note**: Per user instruction, Shopline theme merge/upload live test is **not executed** in this round; all local static, syntax, schema, CI gates, and Playwright 1440px/375px verification suites are executed and passed.

## 1. Script Load Order (`layout/theme.html` Prerequisite)
- `web/layout/theme.html` (line 15) renders `{{#component "sv-dna-head" /}}`, loading `sv-dna/dna.tokens.css`, `sv-dna/dna.primitives.css`, `sv-dna/sv-core.js`, and `sv-dna/dna.runtime.js` (`SVRootPortal` + kill switches + G-0 slot) before `sv-trust-kit/sv-trust-kit.js` and section controllers (`sv-trust-hub.js` / `sv-policy-care-doc.js`).

## 2. Verification Matrix
| Gate | Verification Scope | Result |
| :--- | :--- | :---: |
| G-01 | `STRICT_HEX=1 scripts/check_gates.sh main HEAD ag/trust-system-L5v01` (0 bare hex, path ownership, protected files) | PASS |
| G-02 | `scripts/global_scan.py`, `scripts/paths_check.py`, `scripts/links_check.py`, `scripts/code_checklist.py` | PASS |
| G-03 | JS syntax (`node --check` 3/3 files) + JSON templates (3/3) + Sline `#schema` (2/2) + 0 `{{!--` | PASS |
| G-04 | Brand terms (`SpaceVanta`, `Bundle`, `MTO`, `Scene`, `Privilege`) locked `translate="no" class="notranslate"`; HK entity `CHINA SHIPPING GROUPS LIMITED` & address intact | PASS |
| G-05 | **[刺1-A]** 5 consecutive rounds of `OV-2A` compliance preview drawer open + `Escape` -> deterministic `5/5` focus return | PASS |
| G-06 | **[刺1-B]** `Edge DDP Passport` timeout/offline silent collapse (`trust_passport_timeout_hidden`, 0 visible dynamic slots, 0 orphan `· ·` dots) | PASS |
| G-07 | **[刺1-C]** `?sv_season=on` seasonal immunity (`delta = 0`), third-party social SDK count `=== 0`, `0` portraits | PASS |
| G-08 | **[刺2-A]** Customer Care 2A valid form 3-click burst within `2.5s`: `dispatched === 1 && blocked === 2` | PASS |
| G-09 | **[刺2-B]** Unique `FAQPage` JSON-LD on Trust Hub (`=== 1`), `0` on Policy/Care contextual slice; `G-0` hollow ring `childNodes.length === 0` | PASS |
| G-10 | **[刺2-C]** Mobile `375px` (`scrollWidth <= 375` on Trust Hub, Customer Care, and Details by Market wide table), inputs & `<select>` `fontSize === 16px`, 0 JS runtime errors | PASS |

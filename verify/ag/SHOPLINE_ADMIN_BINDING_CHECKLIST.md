# Shopline Admin Page <-> Sline Template 1:1 Binding Checklist (Phase-1 Bedrock Repair)

Upload the theme ZIP first, then verify each published page in Shopline Admin (`Online Store -> Pages`) binds to the exact template shown below (all templates under `templates/page.*.json` follow the OS 3.0 `sections` + `order` schema so Shopline registers `pageType=preset`, eliminating `notSupport`):

| # | Published Storefront URL Path | Template File (`templates/`) | Shopline Admin Dropdown Template Name | Primary Section Type | Dynamic `page.title` / `page.content` Behavior |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `/pages/bundles` | `templates/page.bundles.json` | `page.bundles` (`SV Page Bundle Studio v2`) | `sv-page-bundle-v2` | Single primary section only (duplicate old `sv-spatial-studio-shell` removed); State 0 + 3D Stage + 2.5D Workbench |
| 2 | `/pages/scene` | `templates/page.scene.json` | `page.scene` (`SV Page Scene v2`) | `sv-page-scene-v2` | Built-in interactive routine hotspots + original vs English over-label switch |
| 3 | `/pages/made-to-order` | `templates/page.mto.json` | `page.mto` (`SV Page MTO v2`) | `sv-page-mto-v2` | Single 1+4 frameless 3D Stage + 2.5D Track A/B Workbench (`mto-studio-v25`) |
| 4 | `/pages/privilege` | `templates/page.privilege.json` | `page.privilege` (`SV Page Privilege v2`) | `sv-page-privilege-v2` | S1 companion tasting/tabletop wall + S2/S3 cards + Z1 HUD |
| 5 | `/pages/lab-reports` | `templates/page.lab-reports.json` | `page.lab-reports` (`SV Page Lab Reports v2`) | `sv-page-lab-reports-v2` | Clears `theme.html` default `policy-lite` constraint; renders CNAS/PONY 43-lot archive |
| 6 | `/pages/about-us` | `templates/page.about.json` | `page.about` (`SV Page About v2`) | `sv-page-about-v2` | Outputs Admin `page.title` & `page.content` when non-empty; falls back to 5-step roadmap when empty |
| 7 | `/pages/customer-care` | `templates/page.contact.json` | `page.contact` (`SV Page Contact v2`) | `sv-page-contact-v2` | Outputs Admin `page.title` & `page.content` when non-empty; falls back to 12h Dongguan care desk |
| 8 | `/pages/policies-international-shipping` | `templates/page.trust-policy.json` | `page.trust-policy` (`SV Page Trust & Policy v2`) | `sv-page-trust-policy-v2` | Calm `policy-lite` (`0` WebGL); renders Admin `page.title` & `page.content` rich text first, fallback if empty |
| 9 | `/pages/policies-business-information-legal-documents` | `templates/page.trust-policy.json` | `page.trust-policy` (`SV Page Trust & Policy v2`) | `sv-page-trust-policy-v2` | Shares `page.trust-policy`; renders USCC legal disclosure fallback cleanly if Admin body is empty |

## Default Fallback Template
- `templates/page.json` -> `sv-page-trust-policy-v2` (ensures any newly created or unmapped Admin page defaults to calm readable `policy-lite` with `page.title` + `page.content`, rather than `notSupport`).
- `templates/page.routines.json` -> retained as a compatible alias (`sv-page-scene-v2`) in case any draft Admin page still references `routines`, while all storefront links point canonically to `/pages/scene`.

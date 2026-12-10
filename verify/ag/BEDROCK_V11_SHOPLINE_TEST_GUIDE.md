# Shopline upload and live check — Bedrock v1.1 (c2df0b2)

Upload `delivery/ag-theme-v2-bedrock-deep/packages/SpaceVanta_Bedrock_v1.1_ShoplineLiveTest_c2df0b2.zip` (ZIP root contains `layout/theme.html`; 177 entries, 3.4 MB).

1. Upload theme. If it rejects `.glb` files in `public/sv-model/assets`, tell us the exact message; 3D then falls back to the R2 asset domain, which returned 404 for all 23 keys at the last probe, so the stage would drop to the 2.5D tray.
2. If it rejects a component (`sv-brand-logo`), send the error text.
3. Bind pages: any admin page now works with the default `page.json` (handles `scene`, `made-to-order`, `privilege`, `bundles`, `lab-reports`, `about-us`, `customer-care`). Dedicated `page.*.json` templates still work.
4. Check on `/pages/bundles` and `/pages/made-to-order`: a live 3D object appears in the stage without clicking; Network shows `.glb` 200 from the theme CDN; `?sv_fx_model=off` shows the 2.5D tray in the same place.
5. Header: real S+V mark; market select has 6 entries; AU/SG/HK open a status card.
6. Look for any `Try 3D again` text (expected none).

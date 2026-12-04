# Tools Used Registry · ag/fix-sline-head-fx-mount (Protocol 17 v1.0)

BRANCH: ag/fix-sline-head-fx-mount
TOOLS_USED: T04, T09, T10, T12

## Tool Execution Mapping
- **T04** (Playwright Chromium full Home + Shopline Sline Editor `<iframe>` simulation): Verified `<head>` integrity (`slHeaderScriptParent === 'HEAD'`, `fxCfgTag === 'META'`, `fxCfgParent === 'HEAD'`, both SoftFX CSS links in `HEAD`), desktop `1440×900` (`DESKTOP_READY`) & mobile `375×812` (`MOBILE_READY`), `0` page errors, `0` redirects.
- **T09** (`STRICT_HEX=1` gate & static Sline/JS/JSON audit): Verified `node --check` 19/19 JS pass, 0 missing `asset_url()` refs, 0 `!= false`, 0 invalid tags in `<head>`.
- **T10** (Repo CI gates & checklists): Ran `learning_log.py`, `code_checklist.py`, `delivery_manifest.py`, and `STRICT_HEX=1 bash scripts/check_gates.sh origin/main`.
- **T12** (`gh` & `gdrive` CLI): GitHub PR merge to `main` and in-place Google Drive update of `spacevanta-theme-v1-2-5.zip`.

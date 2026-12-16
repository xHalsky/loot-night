# Night 1 text (Paweł's rewrite sheet)

Every line the player reads on the first night, as a sheet for Paweł to rewrite (claude.ai Sheet "Night 1 text").
Rebuild the .xlsx from the code (run from the repo root):

    mkdir -p tools/night1-text/out
    npx tsx tools/night1-text/dump.ts > tools/night1-text/out/dump.json
    # toasts.json: the feed's toast() lines, see build_sheet.py's header
    python3 tools/night1-text/build_sheet.py

Rows marked `route` in Code id carry the onboarding route's start wording (spec §6), built in O5.

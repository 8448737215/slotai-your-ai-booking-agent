
Goal: 2 issues ko stable way me fix karna
1) Voice call start error (`assistant.each value in clientMessages...`)
2) Customize section ka selected character widget me consistently show karna

What I found
- `widget-js` me Vapi config me `clientMessages: ["transcript", "speech-update", "volume-level"]` set hai.
- Current Vapi SDK `volume-level` ko `clientMessages` me accept nahi kar raha; isi wajah se `vapi.start()` 400 de raha hai.
- Character URL dono sources se fail ho rahe hain:
  - `https://snap-book-agent.lovable.app/characters/*.png` → 404
  - Supabase storage `/object/public/characters/*` → bucket missing
- Isliye `onerror` fallback trigger ho kar “AI” SVG dikh raha hai.

Implementation plan

1) Fix voice start config (primary blocker)
- File: `supabase/functions/widget-js/index.ts`
- `vapiCfg.clientMessages` ko strict allowed values tak limit karna (invalid `volume-level` remove).
- Safer approach:
  - either `clientMessages` remove completely (SDK defaults),
  - or set only supported values like `["transcript","speech-update","status-update","tool-calls","tool-calls-result"]`.
- `volume-level` visualizer ko non-blocking banana:
  - `speech-start/speech-end` based animation keep.
  - `volume-level` event listener optional/guarded rahe (start fail kabhi na ho).

2) Restore selected character rendering from Customize
- File: `supabase/functions/widget-js/index.ts`
- Character resolve order ko robust banana:
  1. `bot_avatar_url` (if present)
  2. hosted character URL map (per `bot_character`)
  3. per-character built-in fallback (not generic “AI”)
- Since current external PNG URLs 404 hain, in-script per-character fallback assets add karenge (10 character IDs ke liye distinct SVG/data-uri placeholders), so selected `doctor/salon/hotel...` always visible rahe.
- `charImg()` ko update karke exactly `C.character`-mapped asset return karwana.
- FAB, header, bot bubbles, call overlay sab me same resolver reuse karna (single source of truth).

3) Keep widget responsive + voice overlay intact
- Existing full-widget voice overlay structure retain.
- Ensure character source update overlay avatar par bhi apply ho.
- No layout regressions for mobile/fullscreen states.

4) Sync distribution entrypoint
- File: `public/widget.js`
- Loader query version bump (`v=4.x`) taaki cached broken script load na ho.

5) Verification checklist (must run end-to-end)
- Embed page me:
  - Voice button click → call starts without `clientMessages` error.
  - “Voice error…” message no longer appears.
- Customize me character change karke:
  - FAB icon updates
  - Header avatar updates
  - Bot message avatar updates
  - Voice overlay avatar updates
- Mobile + desktop par closed/open widget states verify.
- Optional sanity check: console me no new widget runtime errors.

Technical notes
- Main breakage config-level hai, webhook/tool logic-level nahi.
- Character issue backend data ka nahi (`bot_character` aa raha hai), asset hosting path ka hai.
- Is fix se selected character deterministic ho jayega even when external image hosting unavailable.

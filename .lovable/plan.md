

## Problem Diagnosis

The character icons (salon, doctor, hotel, etc.) are **not displaying** in the widget because:

1. **Empty Supabase storage bucket**: The widget's `CHAR_BASE` points to `https://cldgzafouuhrwvodumkx.supabase.co/storage/v1/object/public/characters/` — but the `characters` storage bucket has **zero files**. All 10 PNG images only exist locally in `public/characters/`.

2. **Broken fallback chain**: The `imgOnError()` handler first retries the same broken Supabase URL before falling back to an emoji SVG — so users see a generic emoji circle instead of the selected 3D character.

3. **Dashboard preview works fine** because it uses local paths (`/characters/salon.png`), masking the production bug.

## Plan

### 1. Fix `CHAR_BASE` URL in `widget-js/index.ts`
Change `CHAR_BASE` from the empty Supabase storage bucket to the published app URL where the PNGs actually exist:
```
CHAR_BASE = "https://snap-book-agent.lovable.app/characters/"
```

### 2. Fix the fallback chain in `imgOnError()`
Currently it retries the same broken URL. Update to skip straight to SVG emoji if the primary URL fails, making the fallback instant instead of double-failing.

### 3. Redeploy the `widget-js` edge function
After updating the source, deploy so all embedded widgets immediately show the correct character icon selected by the business owner.

### Technical Details
- **File changed**: `supabase/functions/widget-js/index.ts` — lines 10 (CHAR_BASE), 130-135 (imgOnError)
- **Edge function redeployment** required after edit
- No database or frontend changes needed — the Customize page already saves `bot_character` correctly, and the widget already reads it (line 906)


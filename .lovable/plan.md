

## Problem: Character Icons Not Showing in Widget

### Root Cause (Confirmed)
I fetched `https://snap-book-agent.lovable.app/characters/salon.png` and it returns **404**. The preview URL also doesn't serve the file. This means:

1. `CHAR_BASE2` (published URL) → **404** for all character PNGs
2. `CHAR_BASE` (Supabase storage) → **No bucket exists** → also fails
3. Widget always falls back to **emoji SVG** (💇, 🩺, etc.) instead of the real 3D character images

The character PNGs exist in `public/characters/` but are only available during local development, not via external URLs.

### Fix Plan

**Step 1: Create Supabase storage bucket "characters" (public)**
- SQL migration to create a public storage bucket
- Add RLS policy allowing public read access
- This gives us a reliable CDN URL: `https://cldgzafouuhrwvodumkx.supabase.co/storage/v1/object/public/characters/salon.png`

**Step 2: User uploads the 10 character PNGs to the bucket**
- I will provide instructions to upload the files from `public/characters/` to the Supabase storage bucket via the dashboard
- Files: salon.png, doctor.png, hotel.png, chef.png, fitness.png, realestate.png, spa.png, auto.png, education.png, dental.png

**Step 3: Update widget-js CHAR_BASE to use Supabase storage**
- Change `CHAR_BASE` to `https://cldgzafouuhrwvodumkx.supabase.co/storage/v1/object/public/characters/`
- Remove broken `CHAR_BASE2` (published URL that 404s)
- `charImg()` will now load from Supabase storage (always accessible)
- Keep emoji SVG as final fallback

**Step 4: Fix character mapping logic**
- Ensure `characterKey()` correctly maps DB value to PNG filename
- `charImg()` prioritizes: selected character PNG from storage → emoji SVG fallback
- `bot_avatar_url` (custom logo) takes priority if set

**Step 5: Upgrade voice call overlay UI**
- More premium glassmorphism design
- Smoother animations and better typography
- Polished call timer and voice bars

### Technical Detail

Current broken flow:
```text
charImg() → CHAR_BASE2/salon.png (404) 
  → onerror → CHAR_BASE/salon.png (no bucket, 404)
    → onerror → emoji SVG 💇 (what user sees)
```

Fixed flow:
```text
charImg() → CHAR_BASE/salon.png (Supabase storage, works!)
  → onerror → emoji SVG fallback (rarely needed)
```

### After Implementation
User will need to upload the 10 PNG files to the new Supabase storage bucket via the Storage dashboard. I will provide the exact link and instructions.


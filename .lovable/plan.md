
Goal: Fix the Vapi 400 error so voice call actually connects, using the exact errors you shared.

What logs show (confirmed):
1) The fatal error is: assistant.voice.voiceId invalid. Current code sends deepgram voiceId "aura-asteria-en", but your active Vapi SDK/endpoint only accepts the listed IDs (like "asteria", "luna", etc.).
2) There is a second hidden bug: public widget and edge-served widget are out of sync.
   - public/widget.js uses camelCase response keys (vapiPublicKey, systemPrompt, firstMessage)
   - supabase/functions/widget-js/index.ts expects snake_case keys (vapi_public_key, system_prompt, first_message)
   This can break embed behavior differently between dashboard preview and real website.
3) lovable.js postMessage and localhost websocket errors are non-blocking dev-noise, not the voice-call blocker.

Implementation plan

1) Normalize voice config contract (single source of truth)
- Keep voice-token response in camelCase (already done).
- Update supabase/functions/widget-js/index.ts to read camelCase keys.
- Add backward-compatible fallback (check both camelCase + snake_case) to avoid old cached clients breaking.

2) Fix Vapi call payload to match accepted voice schema
- In both public/widget.js and supabase/functions/widget-js/index.ts:
  - Replace current voice block with Vapi-compatible values from your error list:
    - voice.provider: "vapi"
    - voice.voiceId: "asteria" (safe default)
- Keep transcriber and model config, but make model fallback-safe so bad model IDs don’t hard-fail:
  - primary: your Anthropic model
  - fallback: a known working model if Vapi rejects the first one

3) Add robust fallback start strategy (prevents future 400 loops)
- Wrap vapi.start in staged attempts:
  - Attempt A: preferred config
  - Attempt B: same config with simplified model params (remove unsupported optional fields)
  - Attempt C: minimal known-good config
- If one fails with 400, auto-try next; only then show user-facing “couldn’t connect”.

4) Improve error visibility for real debugging
- Parse and print structured Vapi errors (statusCode + message array) in both widget builds.
- Show clearer in-chat failure reason (e.g., “voice profile rejected by Vapi”) instead of generic microphone message.
- Keep microphone message only for permission-denied cases.

5) Keep both widget delivery paths in sync
- Apply identical voice module changes to:
  - public/widget.js (dashboard live preview)
  - supabase/functions/widget-js/index.ts (published embed script)
- This ensures “preview works but website fails” mismatch does not happen again.

6) Validation checklist after patch
- Dashboard / Embed preview:
  - Click call -> mic prompt -> call-start event -> timer runs -> transcript events visible.
- Real embedded site (served from /functions/v1/widget-js):
  - Same flow + no 400 on /call/web.
- Confirm voice-token response shape in network tab and verify Vapi payload contains voiceId "asteria".
- Quick mobile verification: call UI open/close and hangup controls remain usable.

Technical notes (for reliability)
- Current breaking line in logs maps directly to voiceId format mismatch, so this is priority #1 fix.
- Contract drift between widget sources is priority #2; otherwise one environment may keep failing.
- The “lovable.dev target origin” and localhost ws errors are unrelated and should be ignored for this bug.

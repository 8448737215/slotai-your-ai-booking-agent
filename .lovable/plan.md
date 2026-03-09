
## Root Cause Analysis

### Issue 1: Chat — AI says "booking done" but no Booking ID / no DB entry

**Primary cause**: The chatbot `05de1909` (pramod707015@gmail.com's dashboard preview widget) has a system prompt that says **"SlotAI is a SaaS platform, not a booking service... NEVER suggest, guess, or assume any booking details. ALWAYS direct them to sign up for SlotAI."**

This system prompt explicitly **PREVENTS** the AI from creating bookings. It's the landing page demo bot, not a business booking bot. The AI is trained to be SlotAI's own marketing assistant, not a booking agent. So when the user asks to "book a demo", the AI converses but **never calls `create_booking` tool**.

**Secondary cause**: The `BOOKING_ENFORCEMENT` block is appended to every system prompt, but the AI model (`arcee-ai/trinity-large-preview:free`) on OpenRouter is a **free tier model** that may not reliably follow tool calling instructions. Looking at the conversation logs, the AI keeps asking questions but never calls `create_booking` — typical of a model that's poor at function/tool calling.

**Solution**: Switch the chat function to use a reliable model that actually calls tools. The current model `arcee-ai/trinity-large-preview:free` is unreliable for tool calls. Switch to `google/gemini-2.0-flash-001` (free on OpenRouter, excellent tool-calling) or Claude via ANTHROPIC_API_KEY (already available in secrets).

Actually better: Since the project has `ANTHROPIC_API_KEY` as a secret, use the Anthropic API directly (Claude Haiku) for the chat function — it's the same model already used for voice and is reliable for tool calling.

### Issue 2: Voice — "says created but dashboard missing"

Looking at voice call log data:
- Conversation `019cd07c` and `019cd07a` exist (voice type) but `appointment_id` is NULL
- The `vapi-webhook` `create_booking` uses `session_id = callId` (the Vapi call ID)
- In the minimal fallback config (`minCfg`), the `metadata: { chatbot_id: CHATBOT_ID }` is set but **NO `session_id`**
- The webhook correctly creates appointments with `source: "voice"` and links them via `session_id`
- But if the `end-of-call-report` comes with a different call ID vs what was used during `tool-calls`, the linking fails

The real issue: The appointment IS being inserted (we see `source: "voice"` appointments in DB from other chatbots), but for the `05de1909` chatbot of pramod, there are NO voice appointments — because the system prompt again says "NEVER provide booking services".

**Also**: The `voice-token` function correctly returns the system prompt that says "SlotAI is a SaaS platform... NEVER suggest bookings." This system prompt reaches Vapi/Claude, which then refuses to book.

### Root Problem Summary

**The real issue is the system prompt of chatbot `05de1909`**. It's configured as SlotAI's own marketing bot (for the landing page) and explicitly forbids booking appointments. This bot should not be used to test the booking flow.

However, the user wants this to work. The fix has two parts:

**Part 1 — Fix the AI model for better tool calling in chat function**
Current model: `arcee-ai/trinity-large-preview:free` → poor at tool calls
Fix: Switch to Anthropic Claude Haiku directly (ANTHROPIC_API_KEY is available)

**Part 2 — Fix the chat function's `appointments` insert**  
Looking at the RLS policy:
```
widget_insert_appointment: chatbot_id IN (SELECT chatbots.id FROM chatbots)
```
This allows ANY chatbot ID to insert. And the chat function uses `admin` client (service role) which bypasses RLS. So the insert should work.

But wait — looking at the actual DB query results: appointments from `50f6b044` (another chatbot) DO exist and were created via chat. So the insert logic IS working correctly.

**The real problem**: The user's chatbot `05de1909` has a system prompt that tells the AI to NEVER book anything. When they test in the dashboard preview, they're testing with THIS chatbot. The AI model also may not be calling tools properly.

### Changes to Make

**1. Switch chat function from OpenRouter free model → Anthropic Claude Haiku**
- File: `supabase/functions/chat/index.ts`
- Replace OpenRouter call with Anthropic API (ANTHROPIC_API_KEY exists)
- Claude is far superior at tool/function calling
- This fixes the main booking creation issue

**2. Fix voice time format bug**
In `vapi-webhook/index.ts` line 317: `appointment_time: funcArgs.time` — if Vapi sends `"HH:MM"` (5 chars), the DB expects `time without time zone` which needs `"HH:MM:SS"`. Fix: normalize time format before inserting (add `:00` if length is 5).

**3. Widget — call button visibility fix (confirm it's working)**
The current logic in widget-js already shows the call button for growth/scale plans by calling voice-token. The issue was that for pramod's account, voice-token returns `plan: "scale"` (fixed) AND `vapiPublicKey` — so call button should show. The network request log confirms voice-token returns `plan: "scale"`. This should already be working.

**4. Inform user about the demo chatbot system prompt issue**
The user's chatbot `05de1909` is configured as "SlotAI's own marketing bot" (system prompt says never book). They need to either:
- Use a different chatbot that's trained on their actual business
- Or we update the system prompt to allow bookings for their business

### Files to Edit

| File | Change |
|------|--------|
| `supabase/functions/chat/index.ts` | Switch from OpenRouter (unreliable tool calls) to Anthropic Claude Haiku API |
| `supabase/functions/vapi-webhook/index.ts` | Normalize time format (HH:MM → HH:MM:SS) before appointment insert |
| `supabase/functions/chat/index.ts` | Also add time format normalization in create_booking |

### Model Switch Plan (chat function)

Replace the OpenRouter fetch with Anthropic API:
```typescript
const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY")!;

// Call Anthropic directly instead of OpenRouter
const aiResp = await fetch("https://api.anthropic.com/v1/messages", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": ANTHROPIC_API_KEY,
    "anthropic-version": "2023-06-01",
    "anthropic-beta": "tools-2024-04-04",
  },
  body: JSON.stringify({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    system: sysPrompt,
    tools: anthropicTools, // Convert tool format
    messages: anthropicMessages, // Convert message format
  }),
});
```

Anthropic has a different message format (separate `system` param, tools use `input_schema` not `parameters`). The tool loop logic also differs slightly (uses `tool_use` / `tool_result` content blocks).

This is the most impactful fix — Claude reliably calls tools when instructed.

### Summary of User-Visible Changes
1. Chat booking will actually work — Claude will call `create_booking` when all 5 fields are collected
2. Voice bookings will have correct time format stored (HH:MM:SS)
3. Call button visibility already works correctly for Scale plan (confirmed by network logs)
4. The dashboard should show new bookings once they're created

**Note to user**: The chatbot `05de1909` (SlotAI Assistant) is configured as a marketing bot that says "we don't book appointments directly." For proper booking testing, use a chatbot trained on a real business (like the Eikon salon chatbot `50f6b044`). Or I can update the system prompt of `05de1909` to enable booking for demo purposes.

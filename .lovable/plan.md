

## Problem Analysis

From the webhook logs, the critical issue is: **`[Vapi] End of call report for chatbot: undefined`**

The `metadata.chatbot_id` is not reaching the vapi-webhook. Vapi transient assistants don't reliably forward the `metadata` object to server-side webhook payloads. This means:
- Call logs never save (chatbot_id is undefined → early return)
- Appointments from voice never save (same reason)
- Conversations never created for voice calls
- Transcripts never stored

The text chat agent works because the `chat` edge function receives `chatbot_id` directly from the widget's HTTP request body. Voice calls go through Vapi's servers, which strips/loses the metadata.

## Fix Plan

### 1. Widget-js: Pass chatbot_id via webhook URL query param (fallback)

In `supabase/functions/widget-js/index.ts`, change:
```
var webhookUrl = SUPABASE_URL + "/functions/v1/vapi-webhook";
```
to:
```
var webhookUrl = SUPABASE_URL + "/functions/v1/vapi-webhook?chatbot_id=" + CHATBOT_ID + "&session_id=" + sessionId;
```

This ensures the chatbot_id reaches the webhook regardless of Vapi's metadata handling.

### 2. Vapi-webhook: Extract chatbot_id from URL params as fallback

Update the webhook to read `chatbot_id` from query params when `metadata.chatbot_id` is missing. Apply this to all three handlers (tool-calls, function-call, end-of-call-report).

### 3. Vapi-webhook: Always create conversation for voice calls

Currently, a conversation is only created during `create_booking`. Update the `end-of-call-report` handler to:
- Create a conversation record for every voice call (not just bookings)
- Save full transcript as messages (user + assistant) in the messages table
- Link appointment_id if a booking was made during the call

### 4. Vapi-webhook: Save voice messages to messages table

After creating/finding the conversation, loop through the transcript messages and insert them into the `messages` table — exactly like the chat function does.

### Technical Details

**Files to edit:**
- `supabase/functions/widget-js/index.ts` — lines ~776 (webhookUrl), ~844 (minCfg serverUrl)
- `supabase/functions/vapi-webhook/index.ts` — lines ~21-30 (extract chatbot_id from URL), ~96-174 (end-of-call-report: create conversation + save messages)

**Edge functions to redeploy:** `widget-js`, `vapi-webhook`

No database changes needed — all tables (conversations, messages, call_logs, appointments) already have the right schema.


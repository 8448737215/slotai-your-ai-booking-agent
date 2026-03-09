

## Plan: WhatsApp Notifications, Shopify Integration, and Plan-Gated Features

### Overview

This plan covers 4 features:
1. **WhatsApp appointment notifications** to business owner after booking
2. **Shopify order tracking** integration for AI agent
3. **Embed & Setup UI** with WhatsApp/Shopify integration cards (growth/scale only)
4. **Voice call icon gating** — only show in widget for growth/scale subscribers

---

### 1. WhatsApp Appointment Notifications

**Approach**: Use the WhatsApp Business API via a simple webhook (Twilio or direct Meta API). For MVP, we'll use a new edge function `send-whatsapp` that sends a templated message when a booking is created.

**Changes**:
- **New edge function: `supabase/functions/send-whatsapp/index.ts`**
  - Accepts `appointment_id` + `business_id`
  - Fetches business owner's WhatsApp number from `businesses` table (new column `whatsapp_number`)
  - Sends appointment details via WhatsApp Business API (Twilio)
  - Requires `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM` secrets

- **DB migration**: Add `whatsapp_number text` and `whatsapp_connected boolean default false` to `businesses` table

- **Update `vapi-webhook/index.ts`** and **`chat/index.ts`**: After successful `create_booking`, call `send-whatsapp` function to notify the owner

- **Dashboard Settings**: Add WhatsApp number input field in business settings

### 2. Shopify Order Tracking Integration

**Approach**: Store the Shopify store URL and access token. Create a new edge function that queries Shopify's Admin API for order status. Add a new tool `check_order_status` to both chat and voice agents.

**Changes**:
- **DB migration**: Add `shopify_store_url text`, `shopify_access_token text`, `shopify_connected boolean default false` to `businesses` table

- **New edge function: `supabase/functions/shopify-orders/index.ts`**
  - Accepts order number/email + business_id
  - Queries Shopify Admin API `/admin/api/2024-01/orders.json`
  - Returns order status, tracking info, fulfillment details

- **Update `chat/index.ts`**: Add `check_order_status` tool definition and implementation
- **Update `widget-js/index.ts`**: Add `check_order_status` tool to voice agent config
- **Update `vapi-webhook/index.ts`**: Add `check_order_status` handler

### 3. Embed & Setup — Integration Cards

**Changes to `src/pages/dashboard/Embed.tsx`**:
- Add new "Integrations" section below embed code
- **WhatsApp card**: Input for WhatsApp number, connect/disconnect button, status badge
- **Shopify card**: Input for store URL + access token, connect/disconnect button, status badge
- Both cards show a **lock icon + "Growth/Scale plan required"** badge for free/starter users
- Use `useSubscription()` hook to check plan and disable/lock accordingly

### 4. Voice Call Icon — Plan Gating

**Approach**: The widget fetches chatbot config on init. We need to pass subscription plan info to the widget so it can hide/show the voice call button.

**Changes**:
- **Update widget init fetch** in `widget-js/index.ts`: Also fetch the business's subscription plan by joining `businesses → subscriptions` (via `user_id`). Add `voice_enabled_by_plan` boolean to the config response.
- **Alternative (simpler)**: Add a `voice_plan_enabled` column to `chatbots` table that gets synced when subscription changes. Widget reads this during init and hides `sai-cb` (call button) if false.
- **Chosen approach**: In the widget's `init()` function, after fetching chatbot config, also fetch subscription status via a lightweight endpoint. If plan is not growth/scale, hide the call button with `$("sai-cb").style.display = "none"`.
- **New edge function or modify voice-token**: Return `{ allowed: false }` for free/starter plans so the widget can gate accordingly. This is the most secure approach since it prevents voice calls server-side too.

**Specific implementation**:
- In `voice-token/index.ts`: Check business owner's subscription plan. If free/starter, return `{ error: "Voice calls require Growth or Scale plan", plan_required: true }`.
- In `widget-js/index.ts` init: Fetch plan info and conditionally hide `#sai-cb`. On `startVoiceCall()`, if voice-token returns plan_required, show upgrade message instead of starting call.

---

### Files to Create/Edit

| File | Action |
|------|--------|
| `supabase/functions/send-whatsapp/index.ts` | Create |
| `supabase/functions/shopify-orders/index.ts` | Create |
| `supabase/functions/voice-token/index.ts` | Edit — add plan check |
| `supabase/functions/vapi-webhook/index.ts` | Edit — call send-whatsapp after booking |
| `supabase/functions/chat/index.ts` | Edit — add check_order_status tool, call send-whatsapp |
| `supabase/functions/widget-js/index.ts` | Edit — add check_order_status voice tool, gate voice button |
| `src/pages/dashboard/Embed.tsx` | Edit — add integration cards |
| `src/hooks/use-business.ts` | Edit — expose new fields |
| DB migration | Add whatsapp/shopify columns to businesses |
| `supabase/config.toml` | Add new function configs |

### Secrets Needed
- `TWILIO_ACCOUNT_SID` — for WhatsApp via Twilio
- `TWILIO_AUTH_TOKEN` — for WhatsApp via Twilio  
- `TWILIO_WHATSAPP_FROM` — Twilio WhatsApp sender number

### Important Notes
- Shopify access token stored per-business in DB (encrypted at rest by Supabase)
- WhatsApp notifications are fire-and-forget (non-blocking)
- Plan gating is enforced both client-side (UI) and server-side (voice-token)


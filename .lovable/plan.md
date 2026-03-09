
## Analysis

**Issues found:**
1. **Special account**: `pramod707015@gmail.com` has `plan: free`. Need to override it to `scale` both in DB and in `check-subscription` so Stripe never overwrites it.
2. **Checkout not opening**: Root cause — `window.open(data.url, "_blank")` is called after `await`, so browsers block it as a popup. Fix: open a blank window *before* the async call, then redirect it.
3. **Current plan display**: Already works (shows from `useSubscription` hook), but the hook reads from `check-subscription` which syncs from Stripe. For the special account it reads "free" from Stripe → overrides the DB, so it never shows "scale".
4. **WhatsApp free**: Meta WhatsApp Cloud API is technically free for first 1000 conversations/month but requires Facebook Business verification + meta app approval (weeks long). No instant free option exists. **Decision**: Keep email via Resend (already implemented) as the notification method and relabel it clearly. Remove misleading "WhatsApp number" field — just show email notifications.
5. **Shopify integration**: Current manual token approach is correct for Shopify Custom Apps. OAuth flow requires a Shopify Partner account + published app. The current UX is the best non-OAuth approach.

---

## Changes

### 1. Special account — DB + edge function override

**DB update** (migration): Set `pramod707015@gmail.com`'s subscription to `scale` with full limits.

**`check-subscription/index.ts`**: Add a `SPECIAL_ACCOUNTS` constant at the top. If the user's email matches, skip Stripe and return `scale` plan directly — bypassing any Stripe sync that would downgrade them.

```typescript
const SPECIAL_ACCOUNTS: Record<string, string> = {
  "pramod707015@gmail.com": "scale",
};
// After getting user email, check this first:
if (SPECIAL_ACCOUNTS[user.email]) {
  const plan = SPECIAL_ACCOUNTS[user.email];
  await syncSubscription(supabaseAdmin, user.id, plan, ...);
  return Response({ subscribed: true, plan, ... });
}
```

### 2. Fix checkout popup

**`src/hooks/use-subscription.ts`** — `createCheckout` function:

```typescript
const createCheckout = async (plan: string) => {
  // Open blank window BEFORE the async call — prevents popup blocker
  const win = window.open("", "_blank");
  try {
    const { data, error } = await supabase.functions.invoke("create-checkout", { body: { plan } });
    if (error) { win?.close(); throw error; }
    if (data?.url && win) win.location.href = data.url;
    return data;
  } catch (e) {
    win?.close();
    throw e;
  }
};
```

### 3. Relabel WhatsApp section → "Email Notifications"

In `src/pages/dashboard/Embed.tsx`:
- Remove the "WhatsApp number for reference" input (misleading — we send email not WhatsApp)
- Replace with a simple "Notification Email" input (pre-filled from business notification_email)
- Label clearly: "Get instant email alerts when appointments are booked"
- Keep the Connected badge when email is configured

### 4. Subscription page — show current plan clearly

The page already shows the plan correctly. But for the special account, after the fix, `check-subscription` will return `scale`, so the UI will auto-update correctly.

---

## Files to Edit

| File | Change |
|------|--------|
| `supabase/functions/check-subscription/index.ts` | Add special account bypass before Stripe lookup |
| `src/hooks/use-subscription.ts` | Fix popup blocker by opening window before async |
| `src/pages/dashboard/Embed.tsx` | Relabel WhatsApp → Email notifications, remove phone input |
| DB migration | Update pramod707015@gmail.com subscription to scale plan |

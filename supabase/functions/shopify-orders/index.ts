import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.97.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { business_id, order_number, email, phone } = await req.json();
    if (!business_id) {
      return new Response(JSON.stringify({ error: "Missing business_id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: biz, error: bizErr } = await admin
      .from("businesses")
      .select("shopify_store_url, shopify_access_token, shopify_connected")
      .eq("id", business_id)
      .single();

    if (bizErr || !biz || !biz.shopify_connected || !biz.shopify_store_url || !biz.shopify_access_token) {
      return new Response(JSON.stringify({ success: false, message: "Shopify not connected for this business" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const storeUrl = biz.shopify_store_url.replace(/\/+$/, "");
    const token = biz.shopify_access_token;

    // Build search query
    let searchUrl = `${storeUrl}/admin/api/2024-01/orders.json?status=any&limit=5`;
    if (order_number) {
      searchUrl += `&name=${encodeURIComponent("#" + order_number.replace("#", ""))}`;
    } else if (email) {
      searchUrl += `&email=${encodeURIComponent(email)}`;
    } else if (phone) {
      searchUrl += `&phone=${encodeURIComponent(phone)}`;
    } else {
      return new Response(JSON.stringify({ success: false, message: "Provide order_number, email, or phone to search" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[Shopify] Fetching:", searchUrl);

    const shopifyRes = await fetch(searchUrl, {
      headers: {
        "X-Shopify-Access-Token": token,
        "Content-Type": "application/json",
      },
    });

    if (!shopifyRes.ok) {
      const errText = await shopifyRes.text();
      console.error("[Shopify] API error:", shopifyRes.status, errText);
      return new Response(JSON.stringify({ success: false, message: "Shopify API error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await shopifyRes.json();
    const orders = data.orders || [];

    if (!orders.length) {
      return new Response(JSON.stringify({
        success: true, found: false,
        message: `No orders found for ${order_number || email || phone}`,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const formatted = orders.map((o: any) => ({
      order_number: o.name,
      status: o.financial_status,
      fulfillment_status: o.fulfillment_status || "unfulfilled",
      total: o.total_price + " " + o.currency,
      created_at: o.created_at,
      items: (o.line_items || []).slice(0, 5).map((li: any) => ({
        name: li.title,
        quantity: li.quantity,
        price: li.price,
      })),
      tracking: (o.fulfillments || []).map((f: any) => ({
        status: f.status,
        tracking_number: f.tracking_number,
        tracking_url: f.tracking_url,
        company: f.tracking_company,
      })),
    }));

    return new Response(JSON.stringify({ success: true, found: true, orders: formatted }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("[Shopify] Error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

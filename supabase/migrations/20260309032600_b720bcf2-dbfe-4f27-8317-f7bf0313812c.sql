ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS whatsapp_number text,
ADD COLUMN IF NOT EXISTS whatsapp_connected boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS shopify_store_url text,
ADD COLUMN IF NOT EXISTS shopify_access_token text,
ADD COLUMN IF NOT EXISTS shopify_connected boolean DEFAULT false;
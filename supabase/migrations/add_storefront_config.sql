-- Non-destructive migration for FlowerHub Calm Canvas Dock & Storefront Config
-- 1. Add single jsonb column to public.shops
ALTER TABLE public.shops
  ADD COLUMN IF NOT EXISTS storefront_config jsonb NOT NULL DEFAULT '{}'::jsonb;

-- 2. Inspect existing public_shops view definition before replacing it
-- (Run this first in Supabase SQL Editor to preserve any existing WHERE filters or security_invoker options)
-- SELECT pg_get_viewdef('public.public_shops', true);

-- 3. Recreate public.public_shops appending storefront_config at the end
-- (Exclude private columns such as owner_id, cashier_pin_hash, etc.)
CREATE OR REPLACE VIEW public.public_shops AS
SELECT
  id,
  slug,
  name_ar,
  name_en,
  logo_url,
  whatsapp_number,
  city,
  maps_url,
  working_hours,
  delivery_note,
  theme,
  is_paused,
  enable_thermal_printer,
  status,
  tagline_ar,
  tagline_en,
  instagram_url,
  prep_time_text,
  hero_style,
  motion_style,
  storefront_config
FROM public.shops;

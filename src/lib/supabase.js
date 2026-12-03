import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://nukbblrndzweionhbcgl.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_Vmy2IxZOXPPH8hUJT2ZAig_U0C5xRTD';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getCurrentUserAndProfile() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) return { user: null, profile: null };

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  return { user, profile, profileError };
}

export async function uploadShopAsset(shopId, folder, file) {
  const path = `${shopId}/${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from('shop-assets')
    .upload(path, file, { contentType: 'image/webp', upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from('shop-assets').getPublicUrl(path);
  return data.publicUrl;
}

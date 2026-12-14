import { createClient } from '@supabase/supabase-js';

// Masukkan langsung URL Supabase kamu di sini agar tidak bergantung pada Env Vercel
const supabaseUrl = 'https://azeqjzpcnxuuccpfjwjp.supabase.co';

// TEMPELKAN ANON KEY (eyJ... atau sb_publishable_...) DI ANTARA TANDA KUTIP DI BAWAH INI:
const supabaseAnonKey = 'sb_publishable_PiNMJV3i4OIQXqHRY7_Wcg_OFLIUKge';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export function formatInternalEmail(username) {
  const clean = username.toLowerCase().trim();
  return `${clean}@kazkastream.com`;
}

export function validateUsername(username) {
  const regex = /^[a-z0-9_]{3,20}$/;
  return regex.test(username);
}

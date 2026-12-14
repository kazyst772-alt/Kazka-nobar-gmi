import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Variabel environment Supabase belum diatur!');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

// Helper konversi username ke format email internal
export function formatInternalEmail(username) {
  const clean = username.toLowerCase().trim();
  return `${clean}@kazkastream.local`;
}

// Helper validasi ketat username (huruf kecil, angka, underscore, 3-20 karakter)
export function validateUsername(username) {
  const regex = /^[a-z0-9_]{3,20}$/;
  return regex.test(username);
}

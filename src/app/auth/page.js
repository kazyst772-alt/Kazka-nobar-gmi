'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase, formatInternalEmail, validateUsername } from '@/lib/supabase';
import { User, Lock, Play, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanUsername = username.toLowerCase().trim();

    if (!validateUsername(cleanUsername)) {
      setError('Username harus 3–20 karakter (hanya huruf kecil, angka, atau underscore _).');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);
    const internalEmail = formatInternalEmail(cleanUsername);

    try {
      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: internalEmail,
          password,
        });

        if (signInError) {
          throw new Error('Username atau password salah.');
        }
      } else {
        const { error: signUpError } = await supabase.auth.signUp({
          email: internalEmail,
          password,
        });

        if (signUpError) {
          if (signUpError.message.includes('already registered')) {
            throw new Error('Username sudah digunakan, silakan pilih yang lain.');
          }
          throw new Error(signUpError.message);
        }
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan autentikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="glass-card rounded-3xl p-7 md:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-kazka-gradient flex items-center justify-center shadow-lg shadow-pink-500/25">
              <Play className="w-6 h-6 text-white fill-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">
              {isLogin ? 'Selamat Datang Kembali' : 'Daftar Akun Baru'}
            </h1>
            <p className="text-xs text-slate-400">
              Cukup gunakan Username & Password tanpa verifikasi email
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Username</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  placeholder="contoh: kazka_gmi"
                  maxLength={20}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#1A1B26]/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500 transition"
                />
              </div>
              <p className="text-[11px] text-slate-500">Hanya huruf kecil, angka, dan underscore (3-20 karakter).</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  minLength={6}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#1A1B26]/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-kazka-gradient font-bold text-sm text-white shadow-lg shadow-pink-500/25 hover:opacity-95 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isLogin ? 'Masuk Sekarang' : 'Buat Akun'}</span>
            </button>
          </form>

          <div className="pt-2 text-center border-t border-white/5">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-xs text-slate-300 hover:text-pink-400 transition"
            >
              {isLogin ? 'Belum punya akun? Daftar di sini' : 'Sudah punya akun? Masuk di sini'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
            }
                    

import Link from 'next/link';
import { Play, Radio, Download, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between px-4 py-6 md:px-10 max-w-6xl mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-kazka-gradient flex items-center justify-center shadow-lg shadow-pink-500/25">
            <Play className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
            Kazka Stream Gmi
          </span>
        </div>

        <Link
          href="/auth"
          className="px-5 py-2.5 rounded-xl glass-card text-sm font-semibold hover:border-pink-500/50 transition"
        >
          Masuk / Daftar
        </Link>
      </header>

      {/* Hero Section */}
      <main className="my-12 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card text-xs font-medium text-pink-300">
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span>Hiburan Tanpa Batas • Tanpa Ribet Email</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
            Nonton Film, Dengar Musik{' '}
            <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400 bg-clip-text text-transparent">
              Bersama Realtime.
            </span>
          </h1>

          <p className="text-slate-400 text-base md:text-lg leading-relaxed max-w-xl">
            Nikmati katalog film pilihan, dengarkan radio komunitas yang tersinkronisasi langsung, obrolan global, dan unduh lagu MP3 favoritmu dalam satu platform modern.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/dashboard"
              className="px-7 py-3.5 rounded-2xl bg-kazka-gradient font-bold text-white shadow-xl shadow-pink-600/30 hover:opacity-95 transition flex items-center gap-2"
            >
              <span>Mulai Jelajahi</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/auth"
              className="px-7 py-3.5 rounded-2xl glass-card font-semibold text-slate-200 hover:bg-white/10 transition"
            >
              Buat Akun Instan
            </Link>
          </div>
        </div>

        {/* Kartu Mengambang 3D */}
        <div className="relative flex justify-center items-center py-6">
          <div className="w-full max-w-md glass-card rounded-3xl p-6 animate-float-3d border border-white/15 shadow-2xl">
            <div className="relative h-48 rounded-2xl overflow-hidden mb-5 bg-gradient-to-br from-purple-900/60 via-pink-900/40 to-orange-900/50 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-kazka-gradient flex items-center justify-center shadow-lg shadow-orange-500/40">
                <Play className="w-7 h-7 text-white fill-white ml-1" />
              </div>
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-black/50 backdrop-blur-md text-orange-300">
                ● LIVE STREAM
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg text-white">Kazka Global Hub</h3>
                  <p className="text-xs text-slate-400">Katalog Film • Radio Sync • MP3</p>
                </div>
                <span className="px-3 py-1 rounded-lg bg-purple-500/20 text-purple-300 text-xs font-semibold">
                  HD Ready
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="p-3 rounded-xl bg-white/5 text-center">
                  <Play className="w-4 h-4 mx-auto mb-1 text-purple-400" />
                  <span className="text-[11px] text-slate-300">Film Populer</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 text-center">
                  <Radio className="w-4 h-4 mx-auto mb-1 text-pink-400" />
                  <span className="text-[11px] text-slate-300">Radio Sync</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 text-center">
                  <Download className="w-4 h-4 mx-auto mb-1 text-orange-400" />
                  <span className="text-[11px] text-slate-300">MP3 Cepat</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <p>© {new Date().getFullYear()} Kazka Stream Gmi. Hak Cipta Dilindungi.</p>
        <div className="flex items-center gap-1.5 text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Dilindungi Enkripsi & RLS Security</span>
        </div>
      </footer>
    </div>
  );
              }
          

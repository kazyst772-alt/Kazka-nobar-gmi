'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { AudioProvider, useAudioPlayer } from '@/lib/AudioContext';
import { Film, Radio, Music, LogOut, LogIn, Play, Pause, Shield, Disc3 } from 'lucide-react';

function FloatingMiniPlayer() {
  const { activeTrack, isPlaying, togglePlay, mode, playRadio } = useAudioPlayer();

  if (!activeTrack) return null;

  return (
    <div className="fixed bottom-[68px] md:bottom-4 inset-x-3 md:inset-x-auto md:right-6 md:w-96 z-40 glass-card rounded-2xl p-2.5 border border-pink-500/30 shadow-2xl flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-kazka-gradient flex items-center justify-center shrink-0">
          <Disc3
            className={`w-5 h-5 text-white ${isPlaying ? 'animate-spin' : ''}`}
            style={{ animationDuration: '6s' }}
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.2 rounded bg-pink-500/20 text-pink-300 text-[9px] font-bold uppercase">
              {mode === 'radio' ? 'Radio Live' : 'MP3'}
            </span>
            <p className="text-xs font-bold text-white truncate">{activeTrack.title}</p>
          </div>
          <p className="text-[11px] text-slate-400 truncate">{activeTrack.artist}</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {mode === 'downloader' && (
          <button
            onClick={playRadio}
            title="Kembali ke Radio Live"
            className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-pink-300"
          >
            Radio
          </button>
        )}
        <button
          onClick={togglePlay}
          className="w-9 h-9 rounded-xl bg-kazka-gradient flex items-center justify-center text-white shadow-md"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-white" />
          ) : (
            <Play className="w-4 h-4 fill-white ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
}

function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setProfile(data);
      } else {
        setProfile(null);
      }
    };

    fetchUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      fetchUser();
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    router.push('/auth');
  };

  const navItems = [
    { href: '/dashboard', label: 'Katalog Film', icon: Film },
    { href: '/dashboard/community', label: 'Radio & Chat', icon: Radio },
    { href: '/dashboard/downloader', label: 'Cari MP3', icon: Music },
  ];

  return (
    <div className="min-h-screen pb-36 md:pb-24">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 glass-nav border-b">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-kazka-gradient flex items-center justify-center shadow-md shadow-pink-500/20">
              <Play className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
              Kazka Stream
            </span>
          </Link>

          {/* Menu Desktop */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
                    active
                      ? 'bg-kazka-gradient text-white shadow-md shadow-pink-500/20'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Info User / Tombol Auth */}
          <div className="flex items-center gap-3">
            {profile ? (
              <>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                  {profile.role === 'admin' && (
                    <Shield className="w-3.5 h-3.5 text-orange-400" />
                  )}
                  <span className="font-semibold text-slate-200">@{profile.username}</span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Keluar"
                  className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                className="px-4 py-2 rounded-xl bg-kazka-gradient text-xs font-bold text-white flex items-center gap-1.5 shadow-md"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 pt-6">{children}</main>

      {/* Mini Player Persisten */}
      <FloatingMiniPlayer />

      {/* Bottom Navigation Bar Khusus Mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-nav border-t px-2 py-2 flex justify-around items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition ${
                active ? 'text-pink-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl ${
                  active ? 'bg-kazka-gradient text-white shadow-md shadow-pink-500/25' : ''
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <AudioProvider>
      <DashboardShell>{children}</DashboardShell>
    </AudioProvider>
  );
            }
      

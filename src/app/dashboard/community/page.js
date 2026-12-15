'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAudioPlayer } from '@/lib/AudioContext';
import { Radio, Send, Shield, UserCheck, KeyRound, Disc3, Play, Pause } from 'lucide-react';

export default function CommunityPage() {
  const { globalTrack, isPlaying, mode, playRadio, togglePlay } = useAudioPlayer();
  const [profile, setProfile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const [musicForm, setMusicForm] = useState({ title: '', artist: '', audio_url: '' });
  const [updatingMusic, setUpdatingMusic] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState('');

  const chatBottomRef = useRef(null);

  useEffect(() => {
    if (globalTrack && !musicForm.title) {
      setMusicForm({
        title: globalTrack.title,
        artist: globalTrack.artist,
        audio_url: globalTrack.audio_url,
      });
    }
  }, [globalTrack]);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setProfile(prof);
      }

      const { data: chatData } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(50);
      if (chatData) setMessages(chatData);
    };

    init();

    const channel = supabase
      .channel('kazka-chat-room')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          setMessages((prev) => [...prev.slice(-49), payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleUpdateGlobalMusic = async (e) => {
    e.preventDefault();
    if (profile?.role !== 'admin') return;
    setUpdatingMusic(true);
    const { error } = await supabase
      .from('global_music')
      .update({
        title: musicForm.title,
        artist: musicForm.artist,
        audio_url: musicForm.audio_url,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);

    setUpdatingMusic(false);
    if (error) alert('Gagal memperbarui musik: ' + error.message);
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!profile || !chatInput.trim() || sendingChat) return;

    const cleanText = chatInput.trim().slice(0, 300);
    setSendingChat(true);
    setChatInput('');

    const { error } = await supabase.from('messages').insert([
      {
        user_id: profile.id,
        username: profile.username,
        role: profile.role,
        content: cleanText,
      },
    ]);

    setSendingChat(false);
    if (error) alert('Gagal mengirim pesan: ' + error.message);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMsg('');
    if (newPassword.length < 6) {
      setPassMsg('Password baru minimal 6 karakter.');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setPassMsg('Gagal: ' + error.message);
    } else {
      setPassMsg('Password berhasil diperbarui!');
      setNewPassword('');
    }
  };

  const isRadioPlaying = mode === 'radio' && isPlaying;

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Kolom Kiri: Global Music Player & Pengelolaan Akun */}
      <div className="lg:col-span-5 space-y-6">
        <div className="glass-card rounded-3xl p-6 space-y-4 border border-pink-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-pink-400 text-xs font-bold uppercase tracking-wider">
              <Radio className="w-4 h-4 animate-pulse" />
              <span>Global Music Sync</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-medium">
              Anti-Reset Sync
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-kazka-gradient flex items-center justify-center shrink-0 shadow-lg">
                <Disc3
                  className={`w-7 h-7 text-white ${isRadioPlaying ? 'animate-spin' : ''}`}
                  style={{ animationDuration: '8s' }}
                />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-base text-white truncate">
                  {globalTrack?.title || 'Memuat Radio...'}
                </h2>
                <p className="text-xs text-slate-400 truncate">
                  {globalTrack?.artist || 'Kazka Stream Gmi'}
                </p>
              </div>
            </div>

            <button
              onClick={mode === 'radio' ? togglePlay : playRadio}
              className="px-4 py-3 rounded-2xl bg-kazka-gradient text-xs font-bold text-white shadow-lg flex items-center gap-1.5 shrink-0"
            >
              {isRadioPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-white" />
                  <span>Jeda</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Dengarkan</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-slate-400">
            Musik akan otomatis menyesuaikan detik siaran aktif dan tetap berjalan saat Anda berpindah halaman.
          </p>

          {/* Panel Kontrol Khusus Admin */}
          {profile?.role === 'admin' && (
            <form onSubmit={handleUpdateGlobalMusic} className="pt-4 border-t border-white/10 space-y-2.5">
              <p className="text-xs font-bold text-orange-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                <span>Kontrol DJ Admin (Ganti Lagu Global)</span>
              </p>
              <input
                type="text"
                required
                placeholder="Judul Lagu"
                value={musicForm.title}
                onChange={(e) => setMusicForm({ ...musicForm, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#1A1B26] border border-white/10 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Nama Artis"
                value={musicForm.artist}
                onChange={(e) => setMusicForm({ ...musicForm, artist: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#1A1B26] border border-white/10 text-xs"
              />
              <input
                type="url"
                required
                placeholder="Direct URL MP3 (https://...)"
                value={musicForm.audio_url}
                onChange={(e) => setMusicForm({ ...musicForm, audio_url: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#1A1B26] border border-white/10 text-xs"
              />
              <button
                type="submit"
                disabled={updatingMusic}
                className="w-full py-2.5 rounded-xl bg-kazka-gradient text-xs font-bold text-white"
              >
                {updatingMusic ? 'Menyiarkan...' : 'Siarkan ke Semua Pendengar'}
              </button>
            </form>
          )}
        </div>

        {/* Kartu Pengelolaan Akun Pribadi */}
        <div className="glass-card rounded-3xl p-6 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-purple-400" />
            <span>Akun Saya</span>
          </h3>

          {profile ? (
            <>
              <div className="p-3.5 rounded-2xl bg-[#1A1B26]/70 flex items-center justify-between text-xs">
                <div>
                  <p className="text-slate-400">Username</p>
                  <p className="font-bold text-white text-sm">@{profile.username}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-lg font-bold uppercase text-[10px] ${
                    profile.role === 'admin'
                      ? 'bg-orange-500/20 text-orange-400'
                      : 'bg-purple-500/20 text-purple-300'
                  }`}
                >
                  {profile.role}
                </span>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-2.5">
                <label className="text-xs text-slate-400 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Ganti Password Baru</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    minLength={6}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Password baru..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#1A1B26] border border-white/10 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
                  >
                    Simpan
                  </button>
                </div>
                {passMsg && <p className="text-[11px] text-pink-400">{passMsg}</p>}
              </form>
            </>
          ) : (
            <div className="text-xs text-slate-400 space-y-3">
              <p>Anda belum masuk. Login untuk ikut mengobrol dan mengelola akun.</p>
              <Link
                href="/auth"
                className="inline-block px-4 py-2 rounded-xl bg-kazka-gradient text-white font-bold"
              >
                Masuk Sekarang
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Kolom Kanan: Chat Global Realtime */}
      <div className="lg:col-span-7 glass-card rounded-3xl flex flex-col h-[540px] overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base text-white">Chat Global Komunitas</h2>
            <p className="text-[11px] text-slate-400">Maksimal 300 karakter per pesan</p>
          </div>
          <span className="text-xs text-slate-400">{messages.length} pesan</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => {
            const isMine = profile?.id === msg.user_id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[11px] font-semibold text-slate-300">
                    @{msg.username}
                  </span>
                  {msg.role === 'admin' && (
                    <span className="px-1.5 py-0.5 rounded bg-kazka-gradient text-[9px] font-bold text-white flex items-center gap-0.5">
                      <Shield className="w-2.5 h-2.5" /> ADMIN
                    </span>
                  )}
                </div>
                <div
                  className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm break-words ${
                    isMine
                      ? 'bg-kazka-gradient text-white rounded-tr-sm'
                      : 'bg-[#1A1B26]/90 border border-white/10 text-slate-200 rounded-tl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}
          <div ref={chatBottomRef} />
        </div>

        <div className="p-3.5 border-t border-white/10 bg-[#1A1B26]/50">
          {profile ? (
            <form onSubmit={handleSendChat} className="flex gap-2">
              <input
                type="text"
                maxLength={300}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Tulis pesan ke obrolan global..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#1A1B26] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
              />
              <button
                type="submit"
                disabled={sendingChat || !chatInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-kazka-gradient text-white font-semibold disabled:opacity-50 flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="text-center py-1 text-xs text-slate-400">
              <Link href="/auth" className="text-pink-400 font-bold hover:underline">
                Login terlebih dahulu
              </Link>{' '}
              untuk mengirim pesan di Chat Global.
            </div>
          )}
        </div>
      </div>
    </div>
  );
        }
                    

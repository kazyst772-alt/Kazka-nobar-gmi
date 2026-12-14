'use client';

import { useState } from 'react';
import { Search, Music, Play, Share2, Loader2, Clock, AlertCircle } from 'lucide-react';

export default function MusicDownloaderPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [showPlayer, setShowPlayer] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);
    setShowPlayer(false);

    try {
      const res = await fetch('/api/music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Gagal mencari lagu.');
      }

      setResult(json.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleShareWhatsApp = () => {
    if (!result) return;
    const text = `🎵 *${result.title}*\nDurasi: ${result.duration}\n\nDengarkan / Unduh MP3 lewat Kazka Stream Gmi:\n${result.audioUrl}`;
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-kazka-gradient flex items-center justify-center shadow-lg shadow-pink-500/25">
          <Music className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white">Music Request & Downloader</h1>
        <p className="text-xs text-slate-400">
          Ketik judul lagu atau nama penyanyi untuk memutar atau membagikan audio MP3
        </p>
      </div>

      {/* Form Pencarian */}
      <form onSubmit={handleSearch} className="glass-card rounded-2xl p-2 flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            required
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Contoh: Alan Walker Faded..."
            className="w-full pl-10 pr-4 py-3 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-xl bg-kazka-gradient text-sm font-bold text-white shadow-md hover:opacity-95 transition flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Cari</span>}
        </button>
      </form>

      {/* Pesan Error */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center gap-3 text-xs text-red-300">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Hasil Lagu */}
      {result && (
        <div className="glass-card rounded-3xl p-6 space-y-5 card-3d border border-white/15">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <img
              src={result.thumbnail}
              alt={result.title}
              className="w-32 h-32 rounded-2xl object-cover shadow-xl shrink-0"
            />
            <div className="space-y-2 text-center sm:text-left min-w-0 flex-1">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[11px] font-semibold">
                MP3 Ready
              </span>
              <h2 className="font-bold text-lg text-white line-clamp-2">{result.title}</h2>
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-slate-400">
                <Clock className="w-3.5 h-3.5 text-orange-400" />
                <span>{result.duration}</span>
              </div>
            </div>
          </div>

          {/* 2 Tombol Utama */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowPlayer(true)}
              className="py-3.5 px-5 rounded-2xl bg-kazka-gradient font-bold text-sm text-white shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 hover:opacity-95 transition"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Putar di Sini</span>
            </button>

            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 font-bold text-sm text-white shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition"
            >
              <Share2 className="w-4 h-4" />
              <span>Bagikan ke WhatsApp</span>
            </button>
          </div>

          {/* Audio Player Muncul Saat Diklik */}
          {showPlayer && (
            <div className="pt-3 border-t border-white/10 space-y-2">
              <p className="text-xs text-slate-400">Memutar Audio:</p>
              <audio
                controls
                autoPlay
                src={result.audioUrl}
                className="w-full h-11 rounded-xl"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

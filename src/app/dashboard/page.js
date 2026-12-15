'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAudioPlayer } from '@/lib/AudioContext';
import { Search, Play, Flame, Plus, Trash2, X, Film, AlertCircle } from 'lucide-react';

export default function MoviesDashboard() {
  const { pauseForMovie } = useAudioPlayer();
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');

  const [newMovie, setNewMovie] = useState({
    title: '',
    genre: '',
    poster_url: '',
    embed_url: '',
    is_popular: true,
  });

  const loadData = async () => {
    setLoading(true);
    setDbError('');

    const { data: moviesData, error: moviesErr } = await supabase
      .from('movies')
      .select('*')
      .order('created_at', { ascending: false });

    if (moviesErr) {
      setDbError(`Error Database: ${moviesErr.message} (Code: ${moviesErr.code || 'unknown'})`);
    }

    if (moviesData) setMovies(moviesData);

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      setIsAdmin(profile?.role === 'admin');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenMovie = (movie) => {
    pauseForMovie(); // Otomatis matikan radio/musik saat film dibuka
    setSelectedMovie(movie);
  };

  const handleAddMovie = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('movies').insert([newMovie]);
    if (error) {
      alert('Gagal menambah film: ' + error.message);
      return;
    }
    setShowAddModal(false);
    setNewMovie({ title: '', genre: '', poster_url: '', embed_url: '', is_popular: true });
    loadData();
  };

  const handleDeleteMovie = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Hapus film ini dari katalog?')) return;
    const { error } = await supabase.from('movies').delete().eq('id', id);
    if (error) {
      alert('Gagal menghapus: ' + error.message);
      return;
    }
    setMovies(movies.filter((m) => m.id !== id));
  };

  const filteredMovies = movies.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.genre.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header & Pencarian */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Film className="w-6 h-6 text-pink-400" />
            <span>Katalog Film</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Pilih tontonan favoritmu dan putar langsung secara instan
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau genre..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-card text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-pink-500"
            />
          </div>

          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 rounded-xl bg-kazka-gradient text-xs font-bold text-white flex items-center gap-1.5 shadow-lg shadow-pink-500/25 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Film</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid Film */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 rounded-2xl glass-card animate-pulse" />
          ))}
        </div>
      ) : filteredMovies.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 text-center space-y-3">
          <p className="text-slate-300 text-sm">
            Tidak ada film yang cocok dengan pencarian Anda.
          </p>
          {dbError && (
            <div className="max-w-md mx-auto p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center gap-2 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{dbError}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {filteredMovies.map((movie) => (
            <div
              key={movie.id}
              onClick={() => handleOpenMovie(movie)}
              className="group cursor-pointer glass-card rounded-2xl overflow-hidden card-3d flex flex-col justify-between"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-slate-900">
                <img
                  src={movie.poster_url}
                  alt={movie.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1B26] via-transparent to-transparent opacity-90" />

                {movie.is_popular && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-kazka-gradient text-[10px] font-bold text-white flex items-center gap-1 shadow-md">
                    <Flame className="w-3 h-3 fill-white" />
                    Populer
                  </span>
                )}

                {isAdmin && (
                  <button
                    onClick={(e) => handleDeleteMovie(e, movie.id)}
                    title="Hapus Film"
                    className="absolute top-2.5 right-2.5 p-2 rounded-xl bg-red-600/80 hover:bg-red-600 text-white backdrop-blur-md transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <div className="w-12 h-12 rounded-full bg-kazka-gradient flex items-center justify-center shadow-xl">
                    <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                  </div>
                </div>
              </div>

              <div className="p-3.5">
                <span className="text-[11px] font-medium text-pink-400">{movie.genre}</span>
                <h3 className="font-bold text-sm text-white line-clamp-1 mt-0.5">
                  {movie.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Video Player */}
      {selectedMovie && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl glass-card rounded-3xl overflow-hidden border border-white/15">
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <div>
                <h3 className="font-bold text-white">{selectedMovie.title}</h3>
                <p className="text-xs text-pink-400">{selectedMovie.genre}</p>
              </div>
              <button
                onClick={() => setSelectedMovie(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={selectedMovie.embed_url}
                title={selectedMovie.title}
                className="w-full h-full"
                allowFullScreen
                allow="autoplay; encrypted-media"
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Film (Khusus Admin) */}
      {showAddModal && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white">Tambah Film Baru</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMovie} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Judul Film"
                value={newMovie.title}
                onChange={(e) => setNewMovie({ ...newMovie, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#1A1B26] border border-white/10 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Genre (misal: Action / Sci-Fi)"
                value={newMovie.genre}
                onChange={(e) => setNewMovie({ ...newMovie, genre: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#1A1B26] border border-white/10 text-sm"
              />
              <input
                type="url"
                required
                placeholder="URL Gambar Poster (https://...)"
                value={newMovie.poster_url}
                onChange={(e) => setNewMovie({ ...newMovie, poster_url: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#1A1B26] border border-white/10 text-sm"
              />
              <input
                type="url"
                required
                placeholder="URL Embed Video (misal: https://www.youtube.com/embed/...)"
                value={newMovie.embed_url}
                onChange={(e) => setNewMovie({ ...newMovie, embed_url: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#1A1B26] border border-white/10 text-sm"
              />
              <label className="flex items-center gap-2 text-xs text-slate-300 pt-1">
                <input
                  type="checkbox"
                  checked={newMovie.is_popular}
                  onChange={(e) => setNewMovie({ ...newMovie, is_popular: e.target.checked })}
                  className="rounded accent-pink-500"
                />
                <span>Tandai sebagai Populer</span>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-kazka-gradient font-bold text-sm text-white shadow-lg"
              >
                Simpan ke Katalog
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
    }
            

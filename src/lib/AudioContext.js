'use client';

import { createContext, useContext, useState, useRef, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const AudioPlayerContext = createContext(null);

export function AudioProvider({ children }) {
  const audioRef = useRef(null);
  const [mode, setMode] = useState('radio'); // 'radio' | 'downloader'
  const [isPlaying, setIsPlaying] = useState(false);
  const [globalTrack, setGlobalTrack] = useState(null);
  const [customTrack, setCustomTrack] = useState(null);

  const activeTrack = mode === 'downloader' && customTrack ? customTrack : globalTrack;

  // Hitung posisi detik radio berdasarkan updated_at dari server (Anti-Reset)
  const syncRadioTime = (trackData) => {
    const audio = audioRef.current;
    if (!audio || !trackData?.updated_at) return;

    const applySeek = () => {
      const startedAt = new Date(trackData.updated_at).getTime();
      const elapsedSeconds = Math.max(0, (Date.now() - startedAt) / 1000);
      if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = elapsedSeconds % audio.duration;
      } else {
        audio.currentTime = elapsedSeconds;
      }
    };

    if (audio.readyState >= 1) {
      applySeek();
    } else {
      audio.addEventListener('loadedmetadata', applySeek, { once: true });
    }
  };

  // Load awal & dengarkan perubahan Radio Global secara Realtime
  useEffect(() => {
    const fetchInitialRadio = async () => {
      const { data } = await supabase
        .from('global_music')
        .select('*')
        .eq('id', 1)
        .single();
      if (data) {
        setGlobalTrack(data);
      }
    };

    fetchInitialRadio();

    const channel = supabase
      .channel('persistent-global-radio')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'global_music', filter: 'id=eq.1' },
        (payload) => {
          setGlobalTrack(payload.new);
          setMode('radio');
          setTimeout(() => {
            syncRadioTime(payload.new);
            audioRef.current?.play().catch(() => {});
          }, 150);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Sinkronisasi Media Session API agar tetap jalan di background HP & muncul di layar kunci
  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator && activeTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: activeTrack.title || 'Kazka Stream Gmi',
        artist: activeTrack.artist || 'Kazka Radio Sync',
        artwork: [
          {
            src:
              activeTrack.thumbnail ||
              'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=512&q=80',
            sizes: '512x512',
            type: 'image/jpeg',
          },
        ],
      });

      navigator.mediaSession.setActionHandler('play', () => {
        audioRef.current?.play().catch(() => {});
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audioRef.current?.pause();
      });
    }
  }, [activeTrack]);

  // Putar Radio Global (langsung melompat ke detik siaran aktif)
  const playRadio = () => {
    setMode('radio');
    setTimeout(() => {
      if (globalTrack) syncRadioTime(globalTrack);
      audioRef.current?.play().catch(() => {});
    }, 100);
  };

  // Putar lagu hasil dari Music Downloader
  const playDownloaderTrack = (track) => {
    setCustomTrack({
      title: track.title,
      artist: track.duration || 'MP3 Downloader',
      audio_url: track.audioUrl,
      thumbnail: track.thumbnail,
    });
    setMode('downloader');
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    }, 100);
  };

  // Toggle Play / Pause dari Mini Player
  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (mode === 'radio' && globalTrack) syncRadioTime(globalTrack);
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  // Otomatis matikan musik saat user menonton film
  const pauseForMovie = () => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  };

  return (
    <AudioPlayerContext.Provider
      value={{
        audioRef,
        mode,
        isPlaying,
        globalTrack,
        activeTrack,
        playRadio,
        playDownloaderTrack,
        togglePlay,
        pauseForMovie,
        syncRadioTime,
      }}
    >
      {children}
      {/* Satu elemen audio persisten di seluruh halaman dashboard */}
      <audio
        ref={audioRef}
        src={activeTrack?.audio_url || ''}
        loop={mode === 'radio'}
        preload="metadata"
        onLoadedMetadata={() => {
          if (mode === 'radio' && globalTrack) {
            syncRadioTime(globalTrack);
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  return useContext(AudioPlayerContext);
        }

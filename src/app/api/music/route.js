import { NextResponse } from 'next/server';

// Rate limiter sederhana berbasis memori (cooldown per IP)
const rateLimitMap = new Map();
const COOLDOWN_MS = 4000; // 4 detik jeda antar pencarian per IP

function isRateLimited(ip) {
  const now = Date.now();
  const lastReq = rateLimitMap.get(ip);
  if (lastReq && now - lastReq < COOLDOWN_MS) {
    return true;
  }
  rateLimitMap.set(ip, now);
  // Bersihkan map jika terlalu besar agar hemat memori
  if (rateLimitMap.size > 1000) {
    rateLimitMap.clear();
  }
  return false;
}

// Sanitasi input string untuk mencegah XSS / injection
function sanitizeQuery(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>{}()[\]\\/]/g, '').trim().slice(0, 100);
}

// Validasi URL agar hanya mengizinkan HTTP/HTTPS publik (Anti-SSRF)
function isValidPublicUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host === '0.0.0.0'
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function POST(request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown-ip';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Terlalu cepat! Tunggu 4 detik sebelum mencari lagu lagi.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const query = sanitizeQuery(body?.query);

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: 'Masukkan judul lagu minimal 2 karakter.' },
        { status: 400 }
      );
    }

    const encodedQuery = encodeURIComponent(query);

    // Daftar Provider dengan sistem Fallback
    const providers = [
      {
        name: 'Primary-ApiCloud',
        url: `https://api-cloud.my.id/downloader/ytplayv2?q=${encodedQuery}`,
        parse: (json) => {
          const data = json?.result || json?.data || json;
          const audio = data?.url || data?.download_url || data?.mp3 || data?.audio;
          if (!audio) return null;
          return {
            title: data?.title || query,
            duration: data?.duration || data?.timestamp || 'Audio MP3',
            thumbnail:
              data?.thumbnail ||
              data?.thumb ||
              'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=500&q=80',
            audioUrl: audio,
          };
        },
      },
      {
        name: 'Fallback-Siputzx',
        url: `https://api.siputzx.my.id/api/d/ytmp3?url=${encodedQuery}`,
        parse: (json) => {
          const data = json?.data;
          if (!data?.dl) return null;
          return {
            title: data?.title || query,
            duration: 'MP3 Stream',
            thumbnail:
              'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=500&q=80',
            audioUrl: data.dl,
          };
        },
      },
    ];

    for (const provider of providers) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);

        const res = await fetch(provider.url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'KazkaStreamGmi/1.0' },
        });
        clearTimeout(timeout);

        if (!res.ok) continue;

        const json = await res.json();
        const parsed = provider.parse(json);

        if (parsed && isValidPublicUrl(parsed.audioUrl)) {
          return NextResponse.json({
            success: true,
            source: provider.name,
            data: parsed,
          });
        }
      } catch {
        // Lanjut ke provider cadangan berikutnya jika gagal
        continue;
      }
    }

    return NextResponse.json(
      { error: 'Lagu tidak ditemukan atau server penyedia sedang sibuk. Coba kata kunci lain.' },
      { status: 404 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Permintaan tidak valid.' },
      { status: 400 }
    );
  }
}

import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Kazka Stream Gmi — Streaming & Komunitas Musik',
  description: 'Platform streaming film, radio musik realtime, dan downloader audio cepat.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="dark">
      <body className={`${inter.className} min-h-screen bg-[#1A1B26] text-slate-100 antialiased selection:bg-pink-500 selection:text-white`}>
        {/* Ornamen Cahaya Ambient Latar Belakang */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-purple-600/20 blur-[120px]" />
          <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-pink-600/15 blur-[120px]" />
          <div className="absolute -bottom-32 left-1/4 w-96 h-96 rounded-full bg-orange-500/15 blur-[120px]" />
        </div>
        {children}
      </body>
    </html>
  );
}

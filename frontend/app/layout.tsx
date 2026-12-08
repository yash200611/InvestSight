import type { ReactNode } from 'react';
import { Inter, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import Sidebar from '../components/shell/sidebar';
import Topbar from '../components/shell/topbar';
import ConfigBanner from '../components/shell/config-banner';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex-mono', display: 'swap' });

export const metadata = {
  title: 'InvestSight — Capital Markets Intelligence',
  description: 'Company intelligence, public comparables and valuation built on sourced market data (Finnhub; may be delayed).',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${plexMono.variable}`}>
      <body style={{ fontFamily: 'var(--font-inter), Inter, system-ui, sans-serif' }}>
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
          <Sidebar />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <Topbar />
            <ConfigBanner />
            <main style={{ padding: '24px 28px', maxWidth: 1320, margin: '0 auto', width: '100%' }}>
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}

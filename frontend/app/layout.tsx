import type { ReactNode } from 'react';
import './globals.css';
import Sidebar from '../components/shell/sidebar';
import Topbar from '../components/shell/topbar';
import ConfigBanner from '../components/shell/config-banner';

export const metadata = {
  title: 'InvestSight',
  description: 'AI Deal Execution Platform for Investment Banking',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F5F7FA' }}>
          <Sidebar />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Topbar />
            <ConfigBanner />
            <main style={{ padding: '2rem', maxWidth: 1280, margin: '0 auto', width: '100%' }}>{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}

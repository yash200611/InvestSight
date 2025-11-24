"use client";

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.push('/dashboard');
  }, [router]);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      backgroundColor: '#0A1128',
      color: '#C9A86A',
      fontSize: 24,
      fontWeight: 600,
    }}>
      Loading InvestSight...
    </div>
  );
}

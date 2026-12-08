'use client';

import { useEffect, useState } from 'react';

interface ServiceStatus {
  ok: boolean;
  message: string;
}

const SERVICE_LABELS: Record<string, string> = {
  finnhub: 'Finnhub',
  ai: 'AI',
  supabase: 'Supabase',
};

export default function ConfigBanner() {
  const [broken, setBroken] = useState<{ name: string; message: string }[]>([]);
  const [dismissed, setDismissed] = useState(false);
  const [hosted, setHosted] = useState(false);

  useEffect(() => {
    // Developer-only. In production the banner appears only for someone who
    // opened the site with ?diagnostics=<DIAGNOSTICS_TOKEN> (kept for the tab session).
    let token: string | null = null;
    if (process.env.NODE_ENV === 'production') {
      try {
        token = new URLSearchParams(window.location.search).get('diagnostics') || sessionStorage.getItem('investsight:diagnostics');
        if (token) sessionStorage.setItem('investsight:diagnostics', token);
      } catch {}
      if (!token) return;
    }
    fetch(`/api/health${token ? `?token=${encodeURIComponent(token)}` : ''}`)
      .then(r => r.json())
      .then(data => {
        if (!data.verbose) return;
        setHosted(Boolean(data.hosted));
        if (!data.ok && data.services) {
          const issues = Object.entries(data.services as Record<string, ServiceStatus>)
            .filter(([, s]) => !s.ok)
            .map(([name, s]) => ({ name: SERVICE_LABELS[name] || name, message: s.message }));
          setBroken(issues);
        }
      })
      .catch(() => {});
  }, []);

  if (dismissed || broken.length === 0) return null;

  return (
    <div style={{
      backgroundColor: '#FEF3C7',
      borderBottom: '1px solid #FCD34D',
      padding: '0.5rem 1.5rem',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: '1rem',
    }}>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', flex: 1 }}>
        <span style={{ fontSize: 14, flexShrink: 0, marginTop: 2, color: '#D97706' }}>⚠</span>
        <div style={{ fontSize: 13, color: '#78350F' }}>
          <strong style={{ color: '#92400E' }}>
            {broken.length} service{broken.length > 1 ? 's' : ''} misconfigured:
          </strong>
          {' '}
          {broken.map((b, i) => (
            <span key={b.name}>
              <strong>{b.name}</strong> — {b.message}
              {i < broken.length - 1 ? '  ·  ' : ''}
            </span>
          ))}
          <span style={{ marginLeft: 8 }}>
            {hosted ? (
              <>Fix in Vercel → Project → Settings → <strong>Environment Variables</strong>, then redeploy.</>
            ) : (
              <>
                Fix in{' '}
                <code style={{ fontFamily: 'monospace', backgroundColor: '#FDE68A', padding: '1px 5px', borderRadius: 3, fontSize: 12 }}>
                  frontend/.env.local
                </code>
              </>
            )}
          </span>
        </div>
      </div>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        style={{
          background: 'none',
          border: 'none',
          fontSize: 20,
          lineHeight: 1,
          cursor: 'pointer',
          color: '#92400E',
          flexShrink: 0,
          padding: '0 2px',
        }}
      >
        ×
      </button>
    </div>
  );
}

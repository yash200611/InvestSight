"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { login, register } from "../../lib/api";
import { supabaseConfigured } from "../../lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error"));
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      if (mode === "login") {
        await login({ email, password });
        router.push(next);
        router.refresh();
      } else {
        const data = await register({ email, password, name });
        if (data.session) {
          router.push(next);
          router.refresh();
        } else {
          setNotice("Account created. Check your inbox to confirm your email, then sign in.");
        }
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <div style={{ display: "flex", justifyContent: "center", paddingTop: 48 }}>
      <form onSubmit={handleSubmit} className="card card-pad" style={{ width: "100%", maxWidth: 400, display: "grid", gap: 14 }}>
        <div>
          <h1 className="page-title" style={{ fontSize: 22 }}>{isLogin ? "Sign in" : "Create your account"}</h1>
          <p className="page-sub" style={{ marginTop: 4 }}>
            {isLogin ? "Access your deal pipeline and saved decks." : "Your deals and decks are stored privately to your account."}
          </p>
        </div>

        {!supabaseConfigured && (
          <div style={{ background: "var(--warn-soft)", color: "var(--warn)", padding: "10px 12px", borderRadius: 8, fontSize: 13 }}>
            Authentication is not configured. Add the Supabase keys to <code>frontend/.env.local</code>.
          </div>
        )}

        {!isLogin && (
          <label>
            <span className="field-label">Full name</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
          </label>
        )}
        <label>
          <span className="field-label">Email</span>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label>
          <span className="field-label">Password</span>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            autoComplete={isLogin ? "current-password" : "new-password"}
          />
        </label>

        {error && <div style={{ background: "var(--neg-soft)", color: "var(--neg)", padding: "10px 12px", borderRadius: 8, fontSize: 13 }}>{error}</div>}
        {notice && <div style={{ background: "var(--pos-soft)", color: "var(--pos)", padding: "10px 12px", borderRadius: 8, fontSize: 13 }}>{notice}</div>}

        <button type="submit" className="btn btn-primary" disabled={loading || !supabaseConfigured} style={{ justifyContent: "center" }}>
          {loading ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
        </button>

        <p style={{ fontSize: 13, color: "var(--text-2)", margin: 0, textAlign: "center" }}>
          {isLogin ? (
            <>No account? <Link href={`/auth/register?next=${encodeURIComponent(next)}`} style={{ color: "var(--brand)", fontWeight: 600 }}>Create one</Link></>
          ) : (
            <>Already registered? <Link href={`/auth/login?next=${encodeURIComponent(next)}`} style={{ color: "var(--brand)", fontWeight: 600 }}>Sign in</Link></>
          )}
        </p>
      </form>
    </div>
  );
}

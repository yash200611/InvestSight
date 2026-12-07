"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { logout } from "../../lib/api";
import { useUser } from "./use-user";

export default function UserMenu() {
  const { user, loading, configured } = useUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  if (!configured || loading) return null;

  if (!user) {
    return (
      <Link href="/auth/login" className="btn btn-primary">
        Sign in
      </Link>
    );
  }

  const name = (user.user_metadata?.full_name as string) || user.email || "Account";
  const initial = name.trim().charAt(0).toUpperCase();

  async function handleLogout() {
    await logout();
    setOpen(false);
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        title={user.email ?? "Account"}
        onClick={() => setOpen((v) => !v)}
        style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: "linear-gradient(135deg,#6366f1,#4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, color: "#fff", cursor: "pointer" }}
      >
        {initial}
      </button>
      {open && (
        <div style={{ position: "absolute", right: 0, top: 42, minWidth: 220, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, boxShadow: "var(--shadow-lg)", padding: 6, zIndex: 60 }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border)", marginBottom: 4 }}>
            <div style={{ fontWeight: 650, fontSize: 13, color: "var(--text)" }}>{name}</div>
            <div style={{ fontSize: 12, color: "var(--text-3)" }}>{user.email}</div>
          </div>
          <button onClick={handleLogout} className="btn btn-ghost" style={{ width: "100%", border: "none", justifyContent: "flex-start" }}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

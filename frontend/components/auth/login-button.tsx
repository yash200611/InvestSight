"use client";

import { supabase } from "../../lib/supabase";

export default function LoginButton() {
  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      console.error("Login error:", error);
      alert("Login failed");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      <button
        onClick={handleGoogleLogin}
        style={{
          padding: "0.5rem 1rem",
          backgroundColor: "#C9A86A",
          color: "#FFFFFF",
          border: "none",
          borderRadius: 6,
          fontWeight: 600,
          fontSize: 14,
          cursor: "pointer",
        }}
      >
        Login with Google
      </button>
      <button
        onClick={handleLogout}
        style={{
          padding: "0.5rem 1rem",
          backgroundColor: "#FFFFFF",
          color: "#374151",
          border: "1px solid #E5E7EB",
          borderRadius: 6,
          fontWeight: 600,
          fontSize: 14,
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </div>
  );
}

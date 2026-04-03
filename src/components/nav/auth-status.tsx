"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { signOut } from "@/actions/auth";

interface AuthUser {
  name: string;
  role: string;
}

export function AuthStatus() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser({
          name: user.user_metadata?.full_name || user.email || "",
          role: user.user_metadata?.role || "client",
        });
      }
      setLoading(false);
    });
  }, []);

  if (loading) return null;

  if (!user) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href="/login"
          className="px-4 py-2 font-display text-[0.8rem] font-medium text-white/80 hover:text-white border border-white/20 rounded-[var(--radius-default)] transition-colors"
        >
          Log In
        </Link>
        <Link
          href="/contact"
          className="px-4 py-2 font-display text-[0.8rem] font-semibold text-white bg-aqua hover:bg-aqua-bright rounded-[var(--radius-default)] transition-colors"
        >
          Book a Call &rarr;
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/dashboard"
        className="px-4 py-2 font-display text-[0.8rem] font-medium text-white/80 hover:text-white transition-colors"
      >
        Dashboard
      </Link>
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10">
        <span className="font-display text-[0.75rem] font-medium text-white">
          {user.name}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-aqua/20 text-aqua text-[0.6rem] font-bold uppercase">
          {user.role}
        </span>
      </div>
      <form action={signOut}>
        <button
          type="submit"
          className="px-4 py-2 font-display text-[0.8rem] font-medium text-white/60 hover:text-white transition-colors"
        >
          Log Out
        </button>
      </form>
    </div>
  );
}

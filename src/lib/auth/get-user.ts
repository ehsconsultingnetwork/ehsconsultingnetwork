import { createClient } from "@/lib/supabase/server";

export interface AuthUser {
  name: string;
  role: string;
}

/**
 * Server-side helper that reads the current user from Supabase and shapes
 * it for the nav components. Returns null when there's no session.
 *
 * Called from layouts so the rendered HTML matches what the client gets
 * on hydration — preventing React hydration mismatches in the nav.
 */
export async function getAuthUser(): Promise<AuthUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  return {
    name: user.user_metadata?.full_name || user.email || "",
    role: user.user_metadata?.role || "client",
  };
}

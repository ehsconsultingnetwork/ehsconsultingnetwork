"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/input";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState<"client" | "consultant">("client");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
          company,
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Fire welcome notifications async (don't block on result)
    fetch('/api/onboarding/welcome', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: fullName, role }),
    }).catch(() => {/* non-critical */});

    if (role === 'consultant') {
      router.push('/onboarding');
    } else {
      router.push('/dashboard');
    }
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-bg-primary border border-border rounded-2xl p-8 shadow-lg">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <Image
              src="/images/ehs-logo-color.png"
              alt="EHS Consulting Network"
              width={260}
              height={60}
              className="h-16 w-auto mx-auto"
              priority
            />
          </Link>
        </div>

        <h1 className="font-display text-2xl font-bold text-text-primary mb-2 text-center">
          Create Your Account
        </h1>
        <p className="font-body text-sm text-text-muted text-center mb-8">
          Join the EHSCN platform to connect with EHS professionals.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Full Name"
            type="text"
            placeholder="Jane Smith"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            autoComplete="name"
          />

          <Input
            label="Work Email"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            minLength={8}
          />

          <Input
            label="Company"
            type="text"
            placeholder="Acme Corp"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            autoComplete="organization"
          />

          <Select
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as "client" | "consultant")}
            options={[
              { value: "client", label: "Client — I need EHS services" },
              { value: "consultant", label: "Consultant — I provide EHS services" },
            ]}
          />

          {error && (
            <p className="font-body text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-6 bg-aqua text-bg-primary font-display font-semibold text-sm rounded-lg hover:bg-aqua-light transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="font-body text-sm text-text-muted text-center mt-6">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-aqua hover:text-aqua-light transition-colors duration-200 font-medium"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

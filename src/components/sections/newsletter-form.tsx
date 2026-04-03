"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 px-5 py-4 rounded-[var(--radius-default)] bg-aqua/10 border border-aqua/20"
      >
        <span className="text-aqua text-lg" aria-hidden="true">✓</span>
        <p className="text-text-primary font-display text-sm font-medium">
          Thanks! You&apos;ll receive updates at{" "}
          <span className="text-aqua">{email}</span>.
        </p>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col sm:flex-row gap-3"
      aria-label="Subscribe to platform updates"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="flex-1 flex flex-col gap-1">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          placeholder="your@email.com"
          aria-describedby={error ? "newsletter-error" : undefined}
          aria-invalid={!!error}
          className="flex-1 px-4 py-3 bg-bg-primary border border-border rounded-[var(--radius-default)] font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua focus:shadow-[0_0_0_3px_rgba(54,198,170,0.08)] transition-all duration-200"
        />
        {error && (
          <p id="newsletter-error" role="alert" className="text-xs text-red-500 font-display">
            {error}
          </p>
        )}
      </div>
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[var(--radius-default)] font-display font-semibold text-sm bg-amber text-white transition-all duration-200 hover:shadow-[0_4px_20px_rgba(212,127,46,0.4)] hover:-translate-y-px whitespace-nowrap cursor-pointer"
      >
        Subscribe
      </button>
    </form>
  );
}

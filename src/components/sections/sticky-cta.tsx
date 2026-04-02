"use client";

import Link from "next/link";

export function StickyCTA() {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* "Book a Discovery Call" gradient button — hidden on mobile */}
      <Link
        href="/contact"
        className="hidden sm:inline-flex items-center gap-2 px-5 py-3 rounded-full font-display font-semibold text-sm text-white shadow-lg transition-all duration-200 hover:shadow-[0_8px_30px_rgba(54,198,170,0.4)] hover:-translate-y-px"
        style={{
          background: "linear-gradient(135deg, var(--color-aqua), var(--color-blue-bright))",
        }}
      >
        <span aria-hidden="true">📅</span>
        Book a Discovery Call
      </Link>

      {/* Chat bubble */}
      <button
        type="button"
        aria-label="Open chat"
        className="w-12 h-12 rounded-full flex items-center justify-center text-xl text-white shadow-lg transition-all duration-200 hover:scale-110 hover:shadow-[0_8px_24px_rgba(54,198,170,0.4)]"
        style={{ background: "var(--color-aqua)" }}
      >
        💬
      </button>
    </div>
  );
}

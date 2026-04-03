"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { signOut } from "@/actions/auth";
import { NavLink } from "./header";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  links: NavLink[];
}

function AccordionItem({
  link,
  onClose,
}: {
  link: NavLink;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (!link.children) {
    return (
      <Link
        href={link.href!}
        onClick={onClose}
        className="block px-4 py-3 text-[0.9rem] font-medium text-text-primary hover:text-aqua border-b border-border transition-colors font-body"
      >
        {link.label}
      </Link>
    );
  }

  return (
    <div className="border-b border-border">
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between px-4 py-3 text-[0.9rem] font-medium text-text-primary font-body"
      >
        {link.label}
        <svg
          width="14"
          height="14"
          viewBox="0 0 12 12"
          fill="none"
          className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
        >
          <path
            d="M2 4l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {expanded && (
        <div className="bg-bg-secondary pb-2">
          {link.children.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              onClick={onClose}
              className="block px-6 py-2.5 text-[0.85rem] text-text-secondary hover:text-aqua transition-colors font-body"
            >
              {child.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

interface AuthUser {
  name: string;
  role: string;
}

export function MobileMenu({ open, onClose, links }: MobileMenuProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser({
          name: user.user_metadata?.full_name || user.email || "",
          role: user.user_metadata?.role || "client",
        });
      }
      setAuthLoading(false);
    });
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="absolute right-0 top-0 bottom-0 w-80 bg-white shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-border">
          <span className="font-display text-[1rem] font-semibold text-text-primary">
            Menu
          </span>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="p-2 text-text-secondary hover:text-text-primary transition-colors"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="M4 4l12 12M16 4L4 16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1">
          {links.map((link) => (
            <AccordionItem key={link.label} link={link} onClose={onClose} />
          ))}
        </nav>

        {/* Bottom CTA */}
        <div className="p-4 flex flex-col gap-3 border-t border-border">
          {!authLoading && user ? (
            <>
              <div className="flex items-center gap-2 px-3 py-2 rounded-[var(--radius-default)] bg-bg-secondary">
                <span className="font-display text-[0.85rem] font-medium text-text-primary flex-1 truncate">
                  {user.name}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-aqua/20 text-aqua text-[0.6rem] font-bold uppercase flex-shrink-0">
                  {user.role}
                </span>
              </div>
              <Link
                href="/dashboard"
                onClick={onClose}
                className="block text-center px-4 py-2.5 font-display text-[0.85rem] font-semibold text-white bg-aqua hover:bg-aqua-bright rounded-[var(--radius-default)] transition-colors"
              >
                Dashboard
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  className="w-full text-center px-4 py-2.5 font-display text-[0.85rem] font-medium text-text-primary border border-border rounded-[var(--radius-default)] hover:border-red-300 hover:text-red-500 transition-colors"
                >
                  Log Out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={onClose}
                className="block text-center px-4 py-2.5 font-display text-[0.85rem] font-medium text-text-primary border border-border rounded-[var(--radius-default)] hover:border-aqua hover:text-aqua transition-colors"
              >
                Log In
              </Link>
              <Link
                href="/contact"
                onClick={onClose}
                className="block text-center px-4 py-2.5 font-display text-[0.85rem] font-semibold text-white bg-aqua hover:bg-aqua-bright rounded-[var(--radius-default)] transition-colors"
              >
                Book a Call &rarr;
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

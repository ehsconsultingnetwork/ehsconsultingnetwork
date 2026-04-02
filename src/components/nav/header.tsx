"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MobileMenu } from "./mobile-menu";

export interface NavLink {
  label: string;
  href?: string;
  children?: { label: string; href: string }[];
}

export const NAV_LINKS: NavLink[] = [
  {
    label: "Services",
    children: [
      { label: "All Services", href: "/services" },
      { label: "Safety Audits", href: "/services/audits" },
      { label: "Training", href: "/services/training" },
      { label: "Policy Development", href: "/services/policy" },
      { label: "Consulting", href: "/services/consulting" },
    ],
  },
  {
    label: "Industries",
    children: [
      { label: "All Industries", href: "/industries" },
      { label: "Construction", href: "/industries/construction" },
      { label: "Manufacturing", href: "/industries/manufacturing" },
      { label: "Logistics", href: "/industries/logistics" },
      { label: "Energy", href: "/industries/energy" },
      { label: "Facilities & CRE", href: "/industries/facilities" },
      { label: "Insurance", href: "/industries/insurance" },
      { label: "Automotive", href: "/industries/automotive" },
      { label: "EHS Compliance", href: "/industries/ehs-compliance" },
    ],
  },
  {
    label: "Resources",
    children: [
      { label: "Case Studies", href: "/resources/case-studies" },
      { label: "Podcast", href: "/resources/podcast" },
      { label: "Events", href: "/resources/events" },
      { label: "FAQ", href: "/resources" },
      { label: "Blog", href: "/blog" },
    ],
  },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About", href: "/about" },
  { label: "For Consultants", href: "/consultants" },
];

function DropdownMenu({ items }: { items: { label: string; href: string }[] }) {
  return (
    <div className="absolute top-full left-0 py-2 min-w-[200px] bg-white rounded-[var(--radius-default)] shadow-xl border border-border animate-fade-up">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="block px-4 py-2 text-sm text-text-secondary hover:text-aqua hover:bg-glow transition-colors font-body"
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}

function NavItem({ link }: { link: NavLink }) {
  const [open, setOpen] = useState(false);

  if (link.children) {
    return (
      <div
        className="relative"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <button className="px-3 py-2 font-display text-[0.8rem] font-medium text-white/80 hover:text-white flex items-center gap-1">
          {link.label}
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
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
        {open && <DropdownMenu items={link.children} />}
      </div>
    );
  }

  return (
    <Link
      href={link.href!}
      className="px-3 py-2 font-display text-[0.8rem] font-medium text-white/80 hover:text-white"
    >
      {link.label}
    </Link>
  );
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[rgba(0,0,0,0.6)] backdrop-blur-[20px] backdrop-saturate-[180%]">
        <div className="max-w-[var(--width-max)] mx-auto flex items-center justify-between h-[var(--height-nav)] px-6">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <Image
              src="/images/ehs-logo-white.png"
              alt="EHS Consulting Network"
              height={36}
              width={180}
              style={{ height: "36px", width: "auto" }}
              priority
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <NavItem key={link.label} link={link} />
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden lg:flex items-center gap-3">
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

          {/* Mobile hamburger */}
          <button
            className="lg:hidden flex flex-col gap-[5px] p-2 text-white"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <span className="block w-6 h-0.5 bg-current" />
            <span className="block w-6 h-0.5 bg-current" />
            <span className="block w-6 h-0.5 bg-current" />
          </button>
        </div>
      </header>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        links={NAV_LINKS}
      />
    </>
  );
}

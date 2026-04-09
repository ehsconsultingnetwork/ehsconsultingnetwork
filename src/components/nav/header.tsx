"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Logo } from "@/components/ui/logo";
import { MobileMenu } from "./mobile-menu";
import { AuthStatus } from "./auth-status";
import type { AuthUser } from "@/lib/auth/get-user";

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

function DropdownMenu({ items, menuId }: { items: { label: string; href: string }[]; menuId: string }) {
  return (
    <div
      id={menuId}
      role="menu"
      className="absolute top-full left-0 py-2 min-w-[200px] bg-white rounded-[var(--radius-default)] shadow-xl border border-border animate-fade-up"
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          role="menuitem"
          className="block px-4 py-2 text-sm text-text-secondary hover:text-aqua hover:bg-glow transition-colors font-body"
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}

function NavItem({ link, pathname }: { link: NavLink; pathname: string }) {
  const [open, setOpen] = useState(false);
  const blurTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleOpen = () => {
    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    setOpen(true);
  };

  const handleClose = () => {
    blurTimeoutRef.current = setTimeout(() => setOpen(false), 150);
  };

  if (link.children) {
    // Determine the group prefix from the first child that has a real path segment
    const groupPrefix = link.children[0]?.href.split("/").slice(0, 2).join("/") ?? "";
    const isActive = groupPrefix ? pathname.startsWith(groupPrefix) : false;
    const menuId = `nav-menu-${link.label.toLowerCase().replace(/\s+/g, "-")}`;
    return (
      <div
        className="relative"
        onMouseEnter={handleOpen}
        onMouseLeave={handleClose}
        onFocus={handleOpen}
        onBlur={handleClose}
      >
        <button
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          className={[
            "px-3 py-2 font-display text-[0.8rem] font-medium flex items-center gap-1 transition-colors",
            isActive
              ? "text-white border-b-2 border-aqua"
              : "text-white/80 hover:text-white",
          ].join(" ")}
        >
          {link.label}
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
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
        {open && <DropdownMenu items={link.children} menuId={menuId} />}
      </div>
    );
  }

  const isActive = pathname === link.href;
  return (
    <Link
      href={link.href!}
      className={[
        "px-3 py-2 font-display text-[0.8rem] font-medium transition-colors",
        isActive
          ? "text-white border-b-2 border-aqua"
          : "text-white/80 hover:text-white",
      ].join(" ")}
    >
      {link.label}
    </Link>
  );
}

export function Header({ user }: { user: AuthUser | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[rgba(0,0,0,0.6)] backdrop-blur-[20px] backdrop-saturate-[180%]">
        <div className="max-w-[var(--width-max)] mx-auto flex items-center justify-between h-[var(--height-nav)] px-6">
          {/* Logo */}
          <Link href="/">
            <Image
              src="/images/ehs-logo-icon.png"
              alt="EHS Consulting Network"
              width={123}
              height={48}
              style={{ height: "48px", width: "auto" }}
              priority
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <NavItem key={link.label} link={link} pathname={pathname} />
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden lg:flex items-center">
            <AuthStatus user={user} />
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
        user={user}
      />
    </>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Review", icon: "⌨️" },
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link href="/" className="header-logo">
          <div className="header-logo-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
              <line x1="12" y1="2" x2="12" y2="22" opacity="0.3" />
            </svg>
          </div>
          <div>
            <h1 className="header-title">CodeReview AI</h1>
            <p className="header-subtitle">Virtual Senior Developer</p>
          </div>
        </Link>

        <nav className="header-nav">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`header-nav-link ${
                pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
                  ? "active"
                  : ""
              }`}
            >
              <span className="header-nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <div className="header-status">
            <span className="status-dot status-dot-active" />
            <span className="status-text">AI Ready</span>
          </div>
        </div>
      </div>
    </header>
  );
}

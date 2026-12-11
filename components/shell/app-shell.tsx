import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";
import { brand } from "@/src/core/brand";

export interface ShellLink {
  href: string;
  label: string;
  /** Supply a server-derived current route; this shell does not infer authorization. */
  current?: boolean;
  icon?: ReactNode;
}
export interface AppShellProps {
  children: ReactNode;
  links: readonly ShellLink[];
  title?: string;
  actions?: ReactNode;
}

/** Presentation only. Callers must guard private routes before rendering. */
export function AppShell({ children, links, title, actions }: AppShellProps) {
  return (
    <div className="member-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside className="member-sidebar">
        <Link href="/" className="wordmark"><BrandMark /><span>{brand.name}</span></Link>
        <nav aria-label="Member navigation">{links.map((link) => (
          <Link key={link.href} href={link.href} prefetch={false} aria-current={link.current ? "page" : undefined}>
            {link.icon && <span aria-hidden="true">{link.icon}</span>}<span>{link.label}</span>
          </Link>
        ))}</nav>
      </aside>
      <div className="member-body">
        <header className="member-header"><div><p className="eyebrow">Fictional evaluation network</p>{title && <h1>{title}</h1>}</div>{actions}</header>
        <div id="main-content">{children}</div>
      </div>
    </div>
  );
}

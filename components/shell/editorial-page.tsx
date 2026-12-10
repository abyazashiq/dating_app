import type { ReactNode } from "react";
import { PublicShell } from "./public-shell";

export function EditorialPage({ eyebrow, title, intro, children }: {
  eyebrow: string; title: string; intro: string; children: ReactNode;
}) {
  return <PublicShell><article className="editorial-page"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="lead">{intro}</p>{children}</article></PublicShell>;
}

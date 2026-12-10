import type { ReactNode } from "react";
import Link from "next/link";
import { HiArrowLeft } from "react-icons/hi";

/** A titled dashboard card, with an optional "see all" link in its header. */
export default function DashboardSection({
  id,
  title,
  action,
  children,
  className = "",
  headingSize = "text-base sm:text-lg",
}: {
  /** Id of the heading, which labels the section. */
  id: string;
  title: string;
  action?: { href: string; label: string };
  children: ReactNode;
  className?: string;
  headingSize?: string;
}) {
  return (
    <section aria-labelledby={id} className={`rounded-2xl border border-border bg-card p-4 sm:p-5 ${className}`}>
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id={id} className={`font-bold leading-7 ${headingSize}`}>{title}</h2>
        {action && (
          <Link href={action.href} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold hover:bg-muted">
            {action.label}
            <HiArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

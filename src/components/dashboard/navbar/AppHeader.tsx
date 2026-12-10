"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { LuFlame, LuGlobe, LuMenu, LuSearch } from "react-icons/lu";
import NotificationDropdown from "@/components/ui/NotificationDropdown";
import UserDropdown from "@/components/ui/UserDropdown";
import { ROUTES } from "@/constants/routes";
import { selectDashboardActivity, selectDashboardHomework } from "@/hooks/useStudentDashboard";
import { summarizeHomework } from "@/lib/presentation/dashboard";
import { describeDueDate } from "@/lib/presentation/homework";
import { studentHomeworkDetailPath } from "@/lib/utils/routes";
import { useAppSelector } from "@/store/hooks";
import type { PanelLink } from "@/types/navigation";
import styles from "./studentNavigation.module.css";

const mobileIndicatorClassName = "inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-medium";

export default function AppHeader({
  title,
  links,
  navigationOpen,
  onOpenNavigation,
}: {
  title: string;
  links: PanelLink[];
  navigationOpen: boolean;
  onOpenNavigation: () => void;
}) {
  const overview = usePathname() === ROUTES.studentDashboard;
  const homework = useAppSelector(selectDashboardHomework);
  const streak = useAppSelector((state) => overview ? selectDashboardActivity(state).streak : null);
  const notifications = useMemo(() => {
    if (!overview) return undefined;
    return summarizeHomework(homework?.data).pending.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.course_title,
      time: describeDueDate(item.due_at, homework?.lastFetched ?? null)?.text ?? "بدون مهلت",
      unread: true,
      href: studentHomeworkDetailPath(item.id),
    }));
  }, [overview, homework]);

  return (
    <header className={`${styles.header} sticky top-0 z-40 flex min-h-16 w-full flex-col justify-center gap-2 border-b border-border px-4 py-2.5 ${overview ? "bg-card max-sm:py-4 md:px-6" : "bg-[var(--glass)] shadow-sm backdrop-blur-xl"}`}>
      <div className="flex w-full items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label="باز کردن منوی ناوبری"
            aria-haspopup="dialog"
            aria-expanded={navigationOpen}
            onClick={onOpenNavigation}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted sm:hidden"
          >
            <LuMenu className="size-4" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] leading-4 text-muted-foreground sm:hidden">یادگیری من</p>
            <p className="truncate text-lg font-bold leading-6 sm:text-base" title={title}>{title}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {overview && <DashboardSearch links={links} />}
          <NotificationDropdown items={notifications} />
          <UserDropdown compact />
        </div>
      </div>
      {overview && (
        <div className="flex min-w-0 items-center justify-between gap-2 sm:hidden">
          <span className={mobileIndicatorClassName}>
            <LuGlobe className="size-4 shrink-0 text-brand-secondary dark:text-brand-accent" aria-hidden="true" />
            زبان انگلیسی
          </span>
          {streak !== null && (
            <a href="#dashboard-activity-title" className={`${mobileIndicatorClassName} hover:bg-muted`}>
              <LuFlame className="size-4 shrink-0 text-brand-secondary dark:text-brand-accent" aria-hidden="true" />
              {streak.toLocaleString("fa-IR")} روز پیاپی
            </a>
          )}
        </div>
      )}
    </header>
  );
}

function DashboardSearch({ links }: { links: PanelLink[] }) {
  const details = useRef<HTMLDetailsElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const summary = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const search = query.trim().toLocaleLowerCase("fa-IR");
  const matches = links.filter(({ label, hint }) => `${label} ${hint}`.toLocaleLowerCase("fa-IR").includes(search));

  function closeSearch() {
    if (details.current) details.current.open = false;
    setQuery("");
  }

  return (
    <details
      ref={details}
      className="sm:relative"
      onToggle={(event) => { if (event.currentTarget.open) input.current?.focus(); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) closeSearch(); }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !details.current?.open) return;
        closeSearch();
        summary.current?.focus();
      }}
    >
      <summary ref={summary} aria-label="جست‌وجوی بخش‌ها" className="flex h-11 w-11 cursor-pointer list-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs text-muted-foreground hover:bg-muted sm:h-9 sm:w-auto [&::-webkit-details-marker]:hidden">
        <LuSearch className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">جست‌وجوی بخش‌ها</span>
      </summary>
      <div className="absolute inset-x-4 top-full z-50 mt-2 rounded-xl border border-border bg-card p-2 shadow-lg sm:start-auto sm:end-0 sm:w-68">
        <input ref={input} type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="نام بخش" placeholder="نام بخش" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm" />
        <ul className="mt-1 max-h-60 overflow-y-auto">
          {matches.map(({ link, label, icon: Icon }) => (
            <li key={link}>
              <Link href={link} prefetch={false} onClick={closeSearch} className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs hover:bg-muted">
                <Icon className="size-4 shrink-0" aria-hidden="true" />{label}
              </Link>
            </li>
          ))}
        </ul>
        {matches.length === 0 && <p className="p-2 text-xs text-muted-foreground">بخشی پیدا نشد.</p>}
      </div>
    </details>
  );
}

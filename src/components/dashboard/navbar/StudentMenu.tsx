import Link from "next/link";
import BrandMark from "@/components/ui/BrandMark";
import UserAvatar from "@/components/ui/UserAvatar";
import { studentProfileLink } from "@/constants/navigation";
import { activePanelLink } from "@/lib/utils/navigation";
import type { User } from "@/types/auth";
import type { PanelGroup } from "@/types/navigation";
import styles from "./studentNavigation.module.css";

const roleLabels = { student: "دانش‌آموز", teacher: "مدرس", admin: "مدیر" };

export function StudentMenu({
  groups,
  pathname,
  label,
  onNavigate,
}: {
  groups: PanelGroup[];
  pathname: string;
  label: string;
  onNavigate?: () => void;
}) {
  const activeId = activePanelLink(groups.flatMap((group) => group.links), pathname)?.id;

  return (
    <nav aria-label={label} className={`${styles.menu} min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain py-3`}>
      {groups.map((group) => (
        <div key={group.id} className={styles.group}>
          <h2 className={`${styles.groupTitle} mb-0.5 text-xs font-medium text-muted-foreground`}>{group.label}</h2>
          <ul className={styles.links}>
            {group.links.map(({ icon: Icon, ...entry }) => {
              const active = activeId === entry.id;
              return (
                <li key={entry.id}>
                  <Link
                    href={entry.link}
                    prefetch={false}
                    aria-label={entry.label}
                    aria-current={active ? "page" : undefined}
                    title={entry.label}
                    onClick={onNavigate}
                    className={`${styles.link} relative flex min-h-8.5 items-center gap-2.5 rounded-lg px-2.5 text-[13px] ${active ? "bg-accent-soft pe-5 font-bold text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className={styles.label}>{entry.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function StudentAccountLink({ user, onNavigate }: { user: User | null; onNavigate?: () => void }) {
  const name = user?.full_name || "کاربر مهمان";

  return (
    <Link
      href={studentProfileLink.link}
      prefetch={false}
      aria-label={`حساب کاربری ${name}`}
      title={name}
      onClick={onNavigate}
      className={`${styles.account} flex shrink-0 items-center gap-2 border-t border-border py-3 text-foreground hover:text-brand-secondary dark:hover:text-brand-accent`}
    >
      <UserAvatar name={user?.full_name} />
      <span className={`${styles.accountText} min-w-0`}>
        <strong className="block truncate text-[13px] font-bold"><bdi dir="auto">{name}</bdi></strong>
        {user && <span className="block text-xs text-muted-foreground">{roleLabels[user.role]}</span>}
      </span>
    </Link>
  );
}

export function StudentMenuBrand() {
  return <BrandMark variant="wordmark" prefetch={false} className={`${styles.brand} min-w-0 max-w-32 [&_img]:h-auto [&_img]:max-w-full dark:[&_img]:brightness-0 dark:[&_img]:invert`} />;
}

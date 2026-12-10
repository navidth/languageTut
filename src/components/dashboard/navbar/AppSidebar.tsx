import { LuPanelRight } from "react-icons/lu";
import type { User } from "@/types/auth";
import type { PanelGroup } from "@/types/navigation";
import { StudentAccountLink, StudentMenu, StudentMenuBrand } from "./StudentMenu";
import styles from "./studentNavigation.module.css";

export default function AppSidebar({
  groups,
  pathname,
  user,
  expanded,
  onToggle,
}: {
  groups: PanelGroup[];
  pathname: string;
  user: User | null;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <aside className={`${styles.sidebar} sticky top-0 z-30 hidden h-dvh min-w-0 flex-col self-start overflow-hidden border-e border-border bg-card px-3.5 text-foreground sm:flex`}>
      <div className={`${styles.sidebarHeader} flex min-w-0 shrink-0 items-center justify-between gap-2 border-b border-border pt-3.5 pb-3`}>
        <StudentMenuBrand />
        <button
          type="button"
          aria-label={expanded ? "فشرده کردن سایدبار" : "باز کردن سایدبار"}
          aria-expanded={expanded}
          onClick={onToggle}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted"
        >
          <LuPanelRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      <StudentMenu groups={groups} pathname={pathname} label="ناوبری سایدبار" />
      <StudentAccountLink user={user} />
    </aside>
  );
}

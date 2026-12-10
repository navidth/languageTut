"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Modal } from "flowbite-react";
import { LuBookOpen, LuHeadphones, LuMic, LuPencil, LuX } from "react-icons/lu";
import AppHeader from "@/components/dashboard/navbar/AppHeader";
import AppSidebar from "@/components/dashboard/navbar/AppSidebar";
import NavbarMobile from "@/components/dashboard/navbar/NavbarMobile";
import { studentNavigation } from "@/constants/navigation";
import { SKILL_NAMES, skillDescriptions, skillLabels } from "@/constants/skills";
import { activePanelLink } from "@/lib/utils/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchSkills } from "@/store/skillsSlice";
import { StudentAccountLink, StudentMenu, StudentMenuBrand } from "./StudentMenu";
import styles from "./studentNavigation.module.css";

const skillNavigationIcons = { listening: LuHeadphones, reading: LuBookOpen, writing: LuPencil, speaking: LuMic };
const drawerTheme = {
  root: {
    base: "fixed inset-0 z-[60] h-dvh overflow-hidden",
    show: { on: "flex bg-[#0f1d24]/55 dark:bg-black/65" },
    sizes: { sm: "max-w-[390px]" },
  },
  content: {
    base: "relative h-dvh w-full p-0 md:h-dvh",
    inner: `${styles.drawer} relative flex h-full max-h-none flex-col overflow-hidden rounded-none bg-card px-5 text-foreground dark:bg-card`,
  },
};

function subscribeToViewport(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function getViewport() {
  if (window.innerWidth < 640) return "phone";
  return window.innerWidth < 1024 ? "tablet" : "desktop";
}

/** The student shell coordinates the responsive menu, drawer and page header. */
export default function StudentNavigation({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const viewport = useSyncExternalStore(subscribeToViewport, getViewport, () => "phone" as const);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const skills = useAppSelector((state) => state.skills.items);
  const [sidebar, setSidebar] = useState<"expanded" | "compact" | undefined>();
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const drawerOpen = drawerPath === pathname && viewport === "phone";
  const sidebarExpanded = sidebar ? sidebar === "expanded" : viewport === "desktop";

  useEffect(() => {
    void dispatch(fetchSkills(1));
  }, [dispatch]);

  useEffect(() => {
    const dismissDrawer = () => setDrawerPath(null);
    function dismissAtDesktopWidth() {
      if (getViewport() !== "phone") dismissDrawer();
    }
    window.addEventListener("popstate", dismissDrawer);
    window.addEventListener("resize", dismissAtDesktopWidth);
    return () => {
      window.removeEventListener("popstate", dismissDrawer);
      window.removeEventListener("resize", dismissAtDesktopWidth);
    };
  }, []);

  const groups = useMemo(() => {
    const skillLinks = SKILL_NAMES.flatMap((name) => {
      const skill = skills.find((item) => item.name === name);
      return skill ? [{
        id: `skill-${skill.id}`,
        link: `/student/skills/${skill.id}`,
        label: skillLabels[name],
        hint: skillDescriptions[name],
        icon: skillNavigationIcons[name],
      }] : [];
    });

    return studentNavigation.map((group) => {
      if (group.id === "practice") return { ...group, links: [...group.links, ...skillLinks] };
      if (group.id === "tools" && !user) {
        return { ...group, links: group.links.filter(({ id }) => id !== "deadlines") };
      }
      return group;
    });
  }, [skills, user]);
  const links = useMemo(() => groups.flatMap((group) => group.links), [groups]);
  const title = activePanelLink(links, pathname)?.label ?? "داشبورد دانش‌آموز";

  function openDrawer() { setDrawerPath(pathname); }
  function closeDrawer() { setDrawerPath(null); }

  return (
    <div className={`${styles.shell} min-h-screen bg-background`} data-sidebar={sidebar}>
      <AppSidebar groups={groups} pathname={pathname} user={user} expanded={sidebarExpanded} onToggle={() => setSidebar(sidebarExpanded ? "compact" : "expanded")} />
      <div className="min-w-0">
        <AppHeader title={title} links={links} navigationOpen={drawerOpen} onOpenNavigation={openDrawer} />
        <main id="main-content" className="mx-auto p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:pb-6 md:p-6">
          {children}
        </main>
      </div>
      <NavbarMobile pathname={pathname} open={drawerOpen} onOpen={openDrawer} />
      <Modal
        aria-label="منوی ناوبری"
        show={drawerOpen}
        onClose={closeDrawer}
        dismissible
        initialFocus={closeButton}
        position="top-left"
        size="sm"
        theme={drawerTheme}
        dir="rtl"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-brand-secondary dark:text-brand-accent">
              <LuBookOpen className="size-4" aria-hidden="true" />
            </span>
            <StudentMenuBrand />
          </div>
          <button ref={closeButton} type="button" aria-label="بستن منو" onClick={closeDrawer} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-border text-muted-foreground hover:bg-muted">
            <LuX className="size-4" aria-hidden="true" />
          </button>
        </div>
        <StudentMenu groups={groups} pathname={pathname} label="پیوندهای منوی ناوبری" onNavigate={closeDrawer} />
        <StudentAccountLink user={user} onNavigate={closeDrawer} />
      </Modal>
    </div>
  );
}

import Link from "next/link";
import { LuMenu } from "react-icons/lu";
import { studentDockLinks } from "@/constants/navigation";
import { isPanelLinkActive } from "@/lib/utils/navigation";
import styles from "./studentNavigation.module.css";

const itemClassName = "flex min-h-12 flex-col items-center justify-center gap-1 rounded-[0.625rem] px-1 text-[10px] leading-4";
const activeClassName = "bg-accent-soft font-bold text-foreground";
const idleClassName = "text-muted-foreground hover:bg-muted hover:text-foreground";

export default function NavbarMobile({ pathname, open, onOpen }: { pathname: string; open: boolean; onOpen: () => void }) {
  const activeId = studentDockLinks.find(({ activeLinks }) => activeLinks.some((link) => isPanelLinkActive(link, pathname)))?.id;

  return (
    <nav aria-label="ناوبری پایین صفحه" className={`${styles.dock} fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 gap-1 border-t border-border bg-card px-3 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] sm:hidden`}>
      {studentDockLinks.map(({ id, link, label, icon: Icon }) => (
        <Link
          key={id}
          href={link}
          prefetch={false}
          aria-current={activeId === id ? "page" : undefined}
          className={`${itemClassName} ${activeId === id ? activeClassName : idleClassName}`}
        >
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={onOpen}
        className={`${itemClassName} cursor-pointer ${open || !activeId ? activeClassName : idleClassName}`}
      >
        <LuMenu className="size-4 shrink-0" aria-hidden="true" />
        بیشتر
      </button>
    </nav>
  );
}

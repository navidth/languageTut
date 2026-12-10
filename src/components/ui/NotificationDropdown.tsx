"use client";

import Link from "next/link";
import { HiChevronDown } from "react-icons/hi";
import { LuBell } from "react-icons/lu";
import { DEMO_NOTIFICATIONS } from "@/constants/notifications";
import HeaderMenu, {
  headerMenuItemClassName,
  headerMenuPanelClassName,
  headerMenuTitleClassName,
} from "./HeaderMenu";

type NotificationItem = (typeof DEMO_NOTIFICATIONS)[number] & { href?: string };

export default function NotificationDropdown({ items }: { items?: NotificationItem[] }) {
  const notifications = items ?? DEMO_NOTIFICATIONS;
  const live = items !== undefined;
  const count = notifications.filter((item) => item.unread).length;

  return (
    <HeaderMenu
      id="dashboard-notification-menu"
      ariaLabel="اعلان‌ها"
      dismissOnClick={live}
      triggerClassName={live ? "grid size-11 cursor-pointer place-items-center rounded-lg border border-border bg-card hover:bg-muted sm:size-9" : "-m-2 flex items-center gap-1 rounded-xl p-2"}
      menuClassName={`${headerMenuPanelClassName} max-w-[calc(100vw-5rem)]`}
      label={(
        <>
          <span className="relative">
            <LuBell className={`${live ? "size-4" : "size-5"} text-brand-secondary dark:text-brand-accent`} aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -end-2 -top-2 grid min-h-4 min-w-4 place-items-center rounded-full bg-brand-accent px-0.5 text-[10px] font-bold text-brand-primary">
                {count.toLocaleString("fa-IR")}
              </span>
            )}
          </span>
          {!live && <HiChevronDown className="size-4" aria-hidden="true" />}
        </>
      )}
    >
      <div className={headerMenuTitleClassName}>اعلان‌ها</div>
      <ul role="none" className="py-1">
        {notifications.length === 0 && (
          <li role="none">
            <span role="menuitem" aria-disabled="true" className={headerMenuItemClassName}>اعلانی برای نمایش وجود ندارد</span>
          </li>
        )}
        {notifications.map((item) => (
          <li key={item.id} role="none">
            <NotificationRow item={item} />
          </li>
        ))}
      </ul>
    </HeaderMenu>
  );
}

function NotificationRow({ item }: { item: NotificationItem }) {
  const className = `${headerMenuItemClassName} flex flex-col items-start gap-0.5`;
  const content = (
    <>
      <span className="flex items-center gap-1.5 text-sm font-bold">
        {item.unread && <span className="size-1.5 shrink-0 rounded-full bg-brand-accent" aria-hidden="true" />}
        {item.title}
      </span>
      <span className="text-xs text-muted-foreground">{item.description}</span>
      <span className="text-[10px] text-muted-foreground">{item.time}</span>
    </>
  );

  return item.href ? (
    <Link href={item.href} role="menuitem" tabIndex={-1} className={className}>{content}</Link>
  ) : (
    <button type="button" role="menuitem" tabIndex={-1} className={className}>{content}</button>
  );
}

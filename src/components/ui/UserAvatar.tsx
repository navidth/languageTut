import { LuUserRound } from "react-icons/lu";

export default function UserAvatar({ name }: { name?: string }) {
  const initials = name?.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();

  return (
    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e7f0f3] text-[11px] font-bold text-brand-secondary dark:bg-[#263f4a] dark:text-white">
      {initials || <LuUserRound className="size-4" />}
    </span>
  );
}

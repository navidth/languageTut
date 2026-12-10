import Link from "next/link";
import { studentQuickLinks } from "@/constants/navigation";
import StatusBadge from "@/components/ui/StatusBadge";
import DashboardSection from "./DashboardSection";

/** Suggested learning actions link to the relevant student pages. */
export default function QuickAccess({ className, pendingHomework, recentExams }: {
  className?: string;
  pendingHomework?: number | null;
  recentExams?: number | null;
}) {
  const captions: Record<string, string | null> = {
    homework: pendingHomework ? `${pendingHomework.toLocaleString("fa-IR")} در انتظار` : null,
    tests: recentExams ? `${recentExams.toLocaleString("fa-IR")} ارسال` : null,
  };

  return (
    <DashboardSection id="dashboard-quick-title" title="پیشنهادهای امروز" className={className}>
      <ul className="divide-y divide-border">
        {studentQuickLinks.map(({ id, link, label, hint, icon: Icon }) => (
          <li key={link}>
            <Link
              href={link}
              className="group flex items-center gap-2.5 rounded-lg py-2 hover:text-brand-secondary dark:hover:text-brand-accent"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary-soft text-brand-secondary group-hover:bg-accent-soft dark:text-white">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold sm:text-sm">{label}</span>
                <span className="mt-0.5 block text-[11px] leading-5 text-muted-foreground">{hint}</span>
              </span>
              {captions[id] && <StatusBadge tone={id === "homework" ? "warning" : "success"}>{captions[id]}</StatusBadge>}
            </Link>
          </li>
        ))}
      </ul>
    </DashboardSection>
  );
}

import { useState } from "react";
import SegmentedControl from "@/components/ui/SegmentedControl";
import { Skeleton } from "@/components/ui/Skeleton";
import type { summarizeActivity } from "@/lib/presentation/dashboard";
import type { SectionStatus } from "@/types/ui";
import DashboardSection from "./DashboardSection";
import styles from "./dashboard.module.css";

const options = [
  { value: "lessons", label: "تکمیل درس" },
  { value: "exams", label: "ارسال آزمون" },
] as const;

type ActivityKind = (typeof options)[number]["value"];

export default function DashboardActivity({
  days,
  status,
  className,
}: {
  days: ReturnType<typeof summarizeActivity>["days"];
  status: Record<ActivityKind, Pick<SectionStatus, "error" | "loading">>;
  className?: string;
}) {
  const [kind, setKind] = useState<ActivityKind>("lessons");
  const total = days.reduce((sum, day) => sum + day[kind], 0);
  const maximum = Math.max(1, ...days.map((day) => day[kind]));
  const { loading, error } = status[kind];

  return (
    <DashboardSection id="dashboard-activity-title" title="فعالیت یادگیری" className={`${className ?? ""} [&>header>h2]:scroll-mt-32`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {loading || error ? "۷ روز گذشته" : `${total.toLocaleString("fa-IR")} مورد در ۷ روز گذشته`}
        </p>
        <SegmentedControl
          label="نوع فعالیت یادگیری"
          options={options}
          value={kind}
          onChange={setKind}
          className="[&_button]:min-h-7 [&_button]:px-2 [&_button]:text-xs"
        />
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-36 rounded-lg" />
      ) : error ? (
        <p className="mt-3 grid min-h-36 place-items-center rounded-lg border border-border p-3 text-center text-sm text-muted-foreground">
          {error}
        </p>
      ) : (
        <ol className="mt-3 grid grid-cols-7 gap-1 border-b border-border px-1 pb-1 sm:gap-2" aria-label="فعالیت در هفت روز گذشته">
          {days.map((day, index) => (
            <li key={day.key} className="min-w-0 text-center">
              <span className="sr-only">{day.date}، {day[kind].toLocaleString("fa-IR")} مورد</span>
              <div aria-hidden="true" className={`${styles.activityTrack} flex h-28 flex-col items-center justify-end gap-1 border-b border-border`}>
                <span className="text-[10px] font-bold text-muted-foreground">{day[kind].toLocaleString("fa-IR")}</span>
                <span
                  className={`w-2/3 max-w-9 rounded-t min-h-px ${index === days.length - 1 ? "bg-brand-accent" : "bg-brand-secondary dark:bg-[#7ba5b6]"}`}
                  style={{ height: `${(day[kind] / maximum) * 78}%` }}
                />
              </div>
              <span aria-hidden="true" className="mt-1 block truncate text-[10px] text-muted-foreground sm:text-xs">{day.label}</span>
            </li>
          ))}
        </ol>
      )}
    </DashboardSection>
  );
}

import Link from "next/link";
import { HiCheckCircle, HiChevronLeft, HiClock } from "react-icons/hi";
import AsyncState from "@/components/ui/AsyncState";
import { Skeleton } from "@/components/ui/Skeleton";
import StatusBadge from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { DASHBOARD_UPCOMING_HOMEWORK } from "@/constants/student";
import { describeDueDate, resolveHomeworkStatus } from "@/lib/presentation/homework";
import { studentHomeworkDetailPath } from "@/lib/utils/routes";
import type { Homework } from "@/types/homework";
import type { HomeworkSummary } from "@/types/student";
import type { SectionStatus } from "@/types/ui";

/** Homework still to send, nearest deadline first. */
export default function UpcomingHomework({
  homework,
  fetchedAt,
  status,
}: {
  homework: HomeworkSummary;
  /** Deadlines count down from when the list was read. */
  fetchedAt: number | null;
  status: SectionStatus;
}) {
  const shown = homework.pending.slice(0, DASHBOARD_UPCOMING_HOMEWORK);
  const hidden = homework.pending.length - shown.length;

  return (
    <section aria-labelledby="dashboard-homework-title">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 id="dashboard-homework-title" className="scroll-mt-36 text-sm font-bold">تکالیف پیش رو</h3>
        <Link href={ROUTES.studentHomework} className="brand-link text-xs">همه تکالیف</Link>
      </div>
      {status.loading ? (
        <div className="space-y-3" aria-hidden="true">
          {Array.from({ length: 2 }, (_, index) => (
            <Skeleton key={index} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : status.error ? (
        <AsyncState message={status.error} retry={status.retry} />
      ) : shown.length === 0 ? (
        <p className="flex items-center gap-2 rounded-lg bg-success-soft p-3 text-xs font-bold text-success">
          <HiCheckCircle className="size-5 shrink-0" aria-hidden="true" />
          تکلیف در انتظاری نداری؛ عالیه!
        </p>
      ) : (
        <>
          <ul className="divide-y divide-border">
            {shown.map((item) => (
              <li key={item.id}>
                <HomeworkRow homework={item} fetchedAt={fetchedAt} />
              </li>
            ))}
          </ul>
          {(hidden > 0 || homework.partial) && (
            <p className="mt-3 text-xs text-muted-foreground">
              {hidden > 0
                ? `و ${hidden.toLocaleString("fa-IR")} تکلیف دیگر در فهرست تکالیف`
                : "تکالیف بیشتری در فهرست تکالیف هست"}
            </p>
          )}
        </>
      )}
    </section>
  );
}

function HomeworkRow({ homework, fetchedAt }: { homework: Homework; fetchedAt: number | null }) {
  const due = describeDueDate(homework.due_at, fetchedAt);
  const late = resolveHomeworkStatus(homework) === "late-open";

  return (
    <Link
      href={studentHomeworkDetailPath(homework.id)}
      className="group flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-2 py-2.5 hover:bg-muted"
    >
      <div className="min-w-0 flex-1 basis-32">
        <p className="text-sm font-bold leading-6">{homework.title}</p>
        <p className="truncate text-xs text-muted-foreground">
          {homework.course_title}
          {homework.lesson_title ? ` · ${homework.lesson_title}` : ""}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <StatusBadge tone={due?.tone ?? "neutral"}>
          <HiClock className="size-3.5" aria-hidden="true" />
          {due?.text ?? "بدون مهلت"}
        </StatusBadge>
        {late && <StatusBadge tone="warning">ارسال با تأخیر پذیرفته می‌شود</StatusBadge>}
      </div>
      <HiChevronLeft className="size-4 shrink-0 text-muted-foreground group-hover:text-brand-accent" aria-hidden="true" />
    </Link>
  );
}

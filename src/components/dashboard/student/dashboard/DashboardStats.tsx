import Link from "next/link";
import type { IconType } from "react-icons";
import { FaLayerGroup } from "react-icons/fa";
import { HiArrowLeft, HiCheckCircle } from "react-icons/hi";
import { MdAssignment, MdCastForEducation, MdQuiz } from "react-icons/md";
import { Skeleton } from "@/components/ui/Skeleton";
import { ROUTES } from "@/constants/routes";
import { describeDueDate } from "@/lib/presentation/homework";
import type { ExamSummary, HomeworkSummary, LearningSummary } from "@/types/student";
import type { CurrentLevel } from "@/types/level";
import type { SectionStatus } from "@/types/ui";

type StatTone = "secondary" | "success" | "accent" | "primary";

const iconTones: Record<StatTone, string> = {
  secondary: "bg-secondary-soft text-brand-secondary dark:text-white",
  success: "bg-success-soft text-success",
  accent: "bg-accent-soft text-brand-accent",
  primary: "bg-primary-soft text-brand-primary dark:text-brand-accent",
};

const fa = (value: number) => value.toLocaleString("fa-IR");

/** Each headline metric opens the page behind it. */
export default function DashboardStats({
  level,
  enrollmentCount,
  learning,
  exams,
  homework,
  homeworkFetchedAt,
  status,
  className,
}: {
  level: CurrentLevel | null;
  enrollmentCount: number;
  learning: LearningSummary;
  exams: ExamSummary;
  homework: HomeworkSummary;
  homeworkFetchedAt: number | null;
  /** Each section loads on its own. */
  status: Record<"overview" | "exams" | "homework", Pick<SectionStatus, "loading" | "error">>;
  className?: string;
}) {
  const nearestDue = describeDueDate(homework.pending[0]?.due_at, homeworkFetchedAt);
  const homeworkCaption = homework.pending.length === 0
    ? "تکلیف معوقه‌ای نداری"
    : nearestDue
      ? `فوری‌ترین: ${nearestDue.text}`
      : "بدون مهلت مشخص";

  return (
    <section aria-labelledby="dashboard-stats-title" className={className}>
      <h2 id="dashboard-stats-title" className="mb-2 text-xl font-bold sm:text-lg">خلاصه یادگیری</h2>
      <div className="grid grid-cols-2 gap-2.5 min-[900px]:grid-cols-5 sm:gap-3 max-[899px]:[&>*:last-child]:col-span-2" aria-busy={status.overview.loading}>
        <StatCard
          href={level ? "/student/levels" : ROUTES.placementTest}
          icon={FaLayerGroup}
          tone="secondary"
          label="سطح زبان"
          value={level ?? "—"}
          caption={level ? "سطح فعلی شما" : "آزمون تعیین سطح"}
        />
        <StatCard
          href="/student/courses"
          icon={MdCastForEducation}
          tone="secondary"
          label="کورس‌های ثبت‌نام‌شده"
          value={fa(enrollmentCount)}
          caption="مشاهده کورس‌های من"
          status={status.overview}
        />
        <StatCard
          href="/student/lessons"
          icon={HiCheckCircle}
          tone="success"
          label="درس‌های تکمیل‌شده"
          value={fa(learning.completedLessons)}
          caption={learning.totalLessons > 0 ? `از ${fa(learning.totalLessons)} درس دوره‌هایت` : "با شروع درس‌ها شمرده می‌شود"}
          status={status.overview}
        />
        <StatCard
          href={ROUTES.studentHomework}
          icon={MdAssignment}
          tone="accent"
          label="تکالیف در انتظار"
          value={`${fa(homework.pending.length)}${homework.partial ? "+" : ""}`}
          caption={homeworkCaption}
          status={status.homework}
        />
        <StatCard
          href={ROUTES.studentTests}
          icon={MdQuiz}
          tone="primary"
          label="میانگین نمره آزمون‌ها"
          value={exams.averagePercent === null ? "—" : `${fa(exams.averagePercent)}٪`}
          caption={exams.taken > 0 ? `از ${fa(exams.taken)} آزمون انجام‌شده` : "هنوز آزمونی نداده‌ای"}
          status={status.exams}
        />
      </div>
    </section>
  );
}

function StatCard({
  href,
  icon: Icon,
  tone,
  label,
  value,
  caption,
  status,
}: {
  href: string;
  icon: IconType;
  tone: StatTone;
  label: string;
  value: string;
  caption: string;
  status?: Pick<SectionStatus, "loading" | "error">;
}) {
  return (
    <Link
      href={href}
      className="group flex min-w-0 flex-col rounded-xl border border-border bg-card p-3.5 transition hover:border-brand-accent/55"
    >
      <div className="flex items-start justify-between gap-x-1.5 sm:grid sm:grid-cols-2 sm:gap-y-2">
        <p className="text-[12px] font-medium leading-5 text-muted-foreground sm:col-span-2 sm:row-start-2">{label}</p>
        <span className={`grid size-5 shrink-0 place-items-center rounded-md sm:col-start-1 sm:row-start-1 sm:size-7 ${iconTones[tone]}`}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <HiArrowLeft
          className="hidden size-4 justify-self-end text-muted-foreground transition group-hover:-translate-x-0.5 group-hover:text-brand-accent sm:col-start-2 sm:row-start-1 sm:block"
          aria-hidden="true"
        />
      </div>
      {status?.loading ? (
        <Skeleton className="mt-1 h-7 w-14" />
      ) : (
        <strong className="mt-1.5 block text-2xl font-bold text-foreground">{status?.error ? "—" : value}</strong>
      )}
      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{status?.error ? "اطلاعات در دسترس نیست" : caption}</p>
    </Link>
  );
}

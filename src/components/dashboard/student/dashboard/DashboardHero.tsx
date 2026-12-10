import { Progress } from "flowbite-react";
import Link from "next/link";
import { HiArrowLeft, HiCalendar } from "react-icons/hi";
import { ROUTES } from "@/constants/routes";
import { BRAND_PROGRESS_THEME } from "@/constants/ui";
import { dashboardHeadline, firstName } from "@/lib/presentation/dashboard";
import { describeDueDate } from "@/lib/presentation/homework";
import { formatPersianDate } from "@/lib/utils/date";
import { studentCoursePath } from "@/lib/utils/routes";
import type { User } from "@/types/auth";
import type { Lesson } from "@/types/course";
import type { Homework } from "@/types/homework";
import type { LearningSummary } from "@/types/student";
import styles from "./dashboard.module.css";

const chipClassName =
  "items-center gap-1.5 rounded-full bg-[#224957] px-2.5 py-1 text-[11px] leading-4 text-[#c1d9e3]";

/** Greeting, the next step, and overall progress from the student's lessons. */
export default function DashboardHero({
  user,
  learning,
  resumeLesson,
  loading,
  pendingHomework,
  homeworkFetchedAt,
}: {
  user: User | null;
  learning: LearningSummary;
  resumeLesson: Lesson | null;
  loading: boolean;
  /** Nearest deadline first. */
  pendingHomework: Homework[];
  homeworkFetchedAt: number | null;
}) {
  const name = firstName(user?.full_name) ?? "دانش‌آموز";
  const level = user?.current_level ?? null;
  const { continueCourse, overallPercent, completedLessons, totalLessons } = learning;
  const headline = loading
    ? "وضعیت یادگیری و دسترسی سریع به محتوای آموزشی"
    : dashboardHeadline({
        pendingHomework: pendingHomework.length,
        nearestDue: describeDueDate(pendingHomework[0]?.due_at, homeworkFetchedAt),
        continueCourse,
        hasLevel: Boolean(level),
      });
  const primary = continueCourse
    ? { href: studentCoursePath(continueCourse.course, resumeLesson?.id), label: "ادامه یادگیری" }
    : { href: ROUTES.studentCourses, label: "انتخاب دوره" };
  const secondary = level
    ? { href: ROUTES.studentTests, label: "تمرین تستی" }
    : { href: ROUTES.placementTest, label: "آزمون تعیین سطح" };

  return (
    <section aria-labelledby="dashboard-title" className={`${styles.artwork} ${styles.hero} rounded-2xl px-4 py-3 text-white sm:p-6`}>
      <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_minmax(13rem,0.55fr)] lg:gap-8">
        <div>
          <div className="flex flex-wrap gap-2">
            <span className={`inline-flex ${chipClassName}`}>
              {level ? `سطح ${level}` : "سطح هنوز مشخص نشده"}
            </span>
            {user?.date_joined && (
              <span className={`hidden sm:inline-flex ${chipClassName}`}>
                <HiCalendar className="size-4 text-brand-accent" aria-hidden="true" />
                عضو از {formatPersianDate(user.date_joined, { year: "numeric", month: "long" })}
              </span>
            )}
          </div>
          <h1 id="dashboard-title" className="mt-2 text-[1.75rem] font-bold leading-[2.125rem] sm:text-4xl">سلام {name}!</h1>
          <p className="mt-1 max-w-xl text-[13px] leading-5 text-[#bed4dc] sm:mt-2 sm:text-sm sm:leading-6">{headline}</p>

          <div className="mt-1.5 flex flex-wrap gap-2 sm:mt-3">
            <Link
              href={primary.href}
              className={`${styles.primaryAction} brand-button inline-flex min-h-11 items-center justify-center gap-2.5 rounded-lg px-3.5 text-[13px]`}
            >
              {primary.label}
              <HiArrowLeft className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href={secondary.href}
              className="hidden items-center justify-center rounded-lg border border-white/20 bg-white/5 px-3 py-2.5 text-xs font-bold hover:bg-white/15 sm:inline-flex sm:text-sm"
            >
              {secondary.label}
            </Link>
          </div>
        </div>

        <div className={`${styles.heroProgress} rounded-xl border px-3 py-2.5 sm:p-4`}>
          <div className="flex items-center justify-between gap-2 text-[13px] font-bold leading-5 sm:text-sm">
            <p>پیشرفت کل یادگیری</p>
            <span className="font-medium text-[#c1d9e3]">{loading || overallPercent === null ? "—" : `${overallPercent.toLocaleString("fa-IR")}٪`}</span>
          </div>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-1.5 text-[13px] leading-5 text-[#c1d9e3]">
            <strong className="text-2xl leading-7 text-white">{loading ? "—" : completedLessons.toLocaleString("fa-IR")}</strong>
            <span>{!loading && totalLessons > 0 && `از ${totalLessons.toLocaleString("fa-IR")} `}درس تکمیل‌شده</span>
          </p>
          <div className="mt-1.5">
            <Progress progress={loading ? 0 : overallPercent ?? 0} textLabel="پیشرفت کل یادگیری" size="sm" theme={BRAND_PROGRESS_THEME} />
          </div>
        </div>
      </div>
    </section>
  );
}

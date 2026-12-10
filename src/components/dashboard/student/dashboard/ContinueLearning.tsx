import Link from "next/link";
import { Progress } from "flowbite-react";
import { HiArrowLeft, HiChevronLeft, HiOutlineClock } from "react-icons/hi";
import { MdCastForEducation } from "react-icons/md";
import AsyncState from "@/components/ui/AsyncState";
import EmptyState from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import StatusBadge from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { DASHBOARD_MORE_COURSES } from "@/constants/student";
import { BRAND_PROGRESS_THEME } from "@/constants/ui";
import { coursePercent } from "@/lib/presentation/dashboard";
import { formatPersianDate } from "@/lib/utils/date";
import { studentCoursePath } from "@/lib/utils/routes";
import type { Lesson } from "@/types/course";
import type { CourseProgress, LearningSummary } from "@/types/student";
import type { SectionStatus } from "@/types/ui";
import DashboardSection from "./DashboardSection";
import styles from "./dashboard.module.css";

const fa = (value: number) => value.toLocaleString("fa-IR");

/** The course to pick up again, then the student's other courses. */
export default function ContinueLearning({
  learning,
  resumeLesson,
  enrollmentCount,
  status,
  className,
}: {
  learning: LearningSummary;
  resumeLesson: Lesson | null;
  enrollmentCount: number;
  status: SectionStatus;
  className?: string;
}) {
  const featured = learning.continueCourse ?? learning.courses[0] ?? null;
  const others = learning.courses.filter((course) => course !== featured).slice(0, DASHBOARD_MORE_COURSES);

  return (
    <DashboardSection
      id="dashboard-courses-title"
      title="ادامه یادگیری"
      className={className}
      headingSize="text-[1.375rem]"
      action={featured ? undefined : { href: "/student/courses", label: "کورس‌های من" }}
    >
      {status.loading ? (
        <div aria-hidden="true">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="mt-4 h-12" />
        </div>
      ) : status.error && !featured ? (
        <AsyncState message={status.error} retry={status.retry} />
      ) : !featured ? (
        enrollmentCount > 0 ? (
          <EmptyState
            icon={MdCastForEducation}
            headingLevel="h3"
            title="دوره‌هایت آماده شروع‌اند"
            description="اولین درس را باز کن تا پیشرفتت اینجا نمایش داده شود."
            action={<Link href="/student/courses" className="brand-button rounded-xl px-5 py-2.5 text-sm">رفتن به کورس‌های من</Link>}
          />
        ) : (
          <EmptyState
            icon={MdCastForEducation}
            headingLevel="h3"
            title="هنوز در دوره‌ای ثبت‌نام نکرده‌ای"
            description="از میان دوره‌ها، دوره مناسب سطح خودت را انتخاب کن."
            action={<Link href={ROUTES.studentCourses} className="brand-button rounded-xl px-5 py-2.5 text-sm">مشاهده همه دوره‌ها</Link>}
          />
        )
      ) : (
        <>
          <FeaturedCourse course={featured} lesson={resumeLesson} />
          {others.length > 0 && (
            <ul className="mt-3 divide-y divide-border">
              {others.map((course) => (
                <li key={course.id}>
                  <CourseRow course={course} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </DashboardSection>
  );
}

function FeaturedCourse({ course, lesson }: { course: CourseProgress; lesson: Lesson | null }) {
  const percent = Math.round(coursePercent(course));
  const finished = percent >= 100;
  const lessonCount = lesson
    ? `درس ${fa(lesson.order)} از ${fa(course.total_lessons)}`
    : `${fa(course.completed_lessons)} از ${fa(course.total_lessons)} درس تکمیل شده`;

  return (
    <article className="grid items-stretch gap-3 min-[900px]:grid-cols-[minmax(7.5rem,0.65fr)_minmax(0,1.35fr)] min-[900px]:gap-4">
      <div aria-hidden="true" className={`${styles.artwork} ${styles.courseCover} flex min-h-26 flex-col rounded-xl px-3.5 pt-3.5 pb-2.5 text-white`}>
        <span className="block h-[5px] w-11 rounded-full bg-brand-accent" />
        <span className="mt-1.5 line-clamp-2 max-w-[72%] text-[1.375rem] font-bold leading-6"><bdi dir="auto">{course.course_title}</bdi></span>
        <span className="mt-auto pt-2 text-[10px] leading-3 text-[#c1d9e3]">دورهٔ سطح {course.level}</span>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={finished ? "success" : "info"}>{finished ? "تکمیل‌شده" : "در جریان"}</StatusBadge>
          <p className="text-[12px] leading-5 text-muted-foreground">{lessonCount}</p>
        </div>
        <h3 className="mt-2 text-[1.375rem] font-bold leading-7"><bdi dir="auto">{course.course_title}</bdi></h3>
        {lesson && <p className="mt-1.5 text-sm leading-5"><bdi dir="auto">{lesson.title}</bdi></p>}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs leading-5">
          <p className="flex items-center gap-1 text-muted-foreground">
            <HiOutlineClock className="size-4 shrink-0" aria-hidden="true" />
            آخرین فعالیت: {formatPersianDate(course.updated_at, { day: "numeric", month: "long" })}
          </p>
          <span className="font-bold text-brand-secondary dark:text-white">{fa(percent)}٪ تکمیل‌شده</span>
        </div>
        <div className="mt-1.5">
          <Progress progress={percent} size="sm" theme={BRAND_PROGRESS_THEME} textLabel={`پیشرفت ${course.course_title}`} />
        </div>
        <Link
          href={studentCoursePath(course.course, lesson?.id)}
          className={`${styles.primaryAction} brand-button mt-2.5 inline-flex min-h-11 items-center gap-2.5 rounded-lg px-3.5 text-[13px]`}
        >
          {finished ? "مرور دوره" : lesson ? "ادامه درس" : "ادامه دوره"}
          <HiArrowLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function CourseRow({ course }: { course: CourseProgress }) {
  const percent = Math.round(coursePercent(course));

  return (
    <Link href={studentCoursePath(course.course)} className="group flex items-center gap-4 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <p className="truncate font-bold transition group-hover:text-brand-secondary dark:group-hover:text-brand-accent">
            {course.course_title}
          </p>
          <span className="shrink-0 text-xs font-black text-muted-foreground">{fa(percent)}٪</span>
        </div>
        <Progress
          progress={percent}
          size="sm"
          theme={BRAND_PROGRESS_THEME}
          textLabel={`پیشرفت ${course.course_title}`}
          className="mt-2"
        />
      </div>
      <HiChevronLeft
        className="size-5 shrink-0 text-muted-foreground transition group-hover:-translate-x-0.5 group-hover:text-brand-accent"
        aria-hidden="true"
      />
    </Link>
  );
}

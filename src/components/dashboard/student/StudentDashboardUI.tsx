"use client";

import Link from "next/link";
import { HiSparkles } from "react-icons/hi";
import LoginPrompt from "@/components/auth/LoginPrompt";
import ContinueLearning from "@/components/dashboard/student/dashboard/ContinueLearning";
import DashboardActivity from "@/components/dashboard/student/dashboard/DashboardActivity";
import DashboardHero from "@/components/dashboard/student/dashboard/DashboardHero";
import DashboardSection from "@/components/dashboard/student/dashboard/DashboardSection";
import DashboardStats from "@/components/dashboard/student/dashboard/DashboardStats";
import LevelCard from "@/components/dashboard/student/dashboard/LevelCard";
import QuickAccess from "@/components/dashboard/student/dashboard/QuickAccess";
import RecentResults from "@/components/dashboard/student/dashboard/RecentResults";
import UpcomingHomework from "@/components/dashboard/student/dashboard/UpcomingHomework";
import styles from "@/components/dashboard/student/dashboard/dashboard.module.css";
import { ROUTES } from "@/constants/routes";
import { useStudentDashboard } from "@/hooks/useStudentDashboard";

export default function StudentDashboardUI() {
  const { session, user, overview, exams, homework, activity } = useStudentDashboard();
  const level = user?.current_level ?? null;
  const recentExams = activity.reduce((count, day) => count + day.exams, 0);

  return (
    <div className={`${styles.overview} mx-auto max-w-[90rem] space-y-4`}>
      <DashboardHero
        user={user}
        learning={overview.learning}
        resumeLesson={overview.resumeLesson}
        loading={overview.loading}
        pendingHomework={homework.summary.pending}
        homeworkFetchedAt={homework.fetchedAt}
      />

      {session === "anonymous" ? (
        <>
          <LoginPrompt message="برای دیدن پیشرفت، تکالیف و نتیجه آزمون‌هایت، وارد حساب دانش‌آموزی شو." />
          <QuickAccess />
        </>
      ) : (
        <>
          <p role="status" className="sr-only">
            {overview.loading ? "در حال دریافت اطلاعات داشبورد..." : ""}
          </p>
          <div className={styles.sections}>
            <DashboardStats
              className={styles.stats}
              level={level}
              enrollmentCount={overview.enrollmentCount}
              learning={overview.learning}
              exams={exams.summary}
              homework={homework.summary}
              homeworkFetchedAt={homework.fetchedAt}
              status={{ overview, exams, homework }}
            />
            <ContinueLearning
              className={styles.course}
              learning={overview.learning}
              resumeLesson={overview.resumeLesson}
              enrollmentCount={overview.enrollmentCount}
              status={overview}
            />
            <QuickAccess
              className={styles.plan}
              pendingHomework={homework.loading || homework.error ? null : homework.summary.pending.length}
              recentExams={exams.loading || exams.error ? null : recentExams}
            />
            <DashboardActivity className={styles.activity} days={activity} status={{ lessons: overview, exams }} />
            <LevelCard className={styles.skills} level={level} />
            <DashboardSection id="dashboard-assignments-title" title="تکالیف و آزمون‌ها" className={styles.assignments}>
              <UpcomingHomework homework={homework.summary} fetchedAt={homework.fetchedAt} status={homework} />
              <div className="mt-3 border-t border-border pt-3">
                <RecentResults exams={exams.summary} status={exams} />
              </div>
            </DashboardSection>
            <DashboardSection id="dashboard-tutor-title" title="دستیار هوشمند زبان" className={`${styles.tutor} !bg-secondary-soft`}>
              <p className="mb-3 text-sm leading-6 text-muted-foreground">انگلیسی تمرین کن یا دربارهٔ درس‌هایت سؤال بپرس.</p>
              <Link href={ROUTES.ai} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-bold hover:border-brand-accent">
                <HiSparkles className="size-4 text-brand-accent" aria-hidden="true" />
                شروع گفتگو
              </Link>
            </DashboardSection>
          </div>
        </>
      )}
    </div>
  );
}

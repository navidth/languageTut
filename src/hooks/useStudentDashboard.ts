"use client";

import { createSelector } from "@reduxjs/toolkit";
import { useCallback, useEffect, useMemo } from "react";
import { DASHBOARD_HOMEWORK_FILTERS } from "@/constants/student";
import { hasActiveSession, useSessionState } from "@/hooks/useSessionState";
import { summarizeActivity, summarizeExams, summarizeHomework, summarizeLearning } from "@/lib/presentation/dashboard";
import { fetchCourseLessons, selectCourseLessons } from "@/store/coursesSlice";
import { fetchHomeworkList, homeworkListKey } from "@/store/homeworkSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchExamSubmissions, fetchStudentOverview } from "@/store/studentSlice";
import type { RootState } from "@/store";

// The first homework page holds the most recent assignments.
const HOMEWORK_KEY = homeworkListKey(DASHBOARD_HOMEWORK_FILTERS);

export function selectDashboardHomework(state: RootState) {
  return state.homework.lists[HOMEWORK_KEY];
}

export const selectDashboardActivity = createSelector(
  [(state: RootState) => state.student.overview, (state: RootState) => state.student.examSubmissions],
  (overview, exams) => {
    const asOf = Math.max(overview.lastFetched ?? 0, exams.lastFetched ?? 0);
    if (!asOf) return { days: [], streak: null };
    const { days, streak } = summarizeActivity(overview.progress.lessons, exams.items, asOf);
    return { days, streak: overview.lastFetched && exams.lastFetched ? streak : null };
  },
);

/**
 * Loads the student's dashboard data with the shared store caches. The
 * featured course's lesson list enriches its card when available.
 */
export function useStudentDashboard() {
  const dispatch = useAppDispatch();
  const session = useSessionState();
  const active = hasActiveSession(session);
  const user = useAppSelector((state) => state.auth.user);
  const overview = useAppSelector((state) => state.student.overview);
  const exams = useAppSelector((state) => state.student.examSubmissions);
  const homework = useAppSelector(selectDashboardHomework);
  const { days: activity } = useAppSelector(selectDashboardActivity);

  useEffect(() => {
    if (!active) return;
    void dispatch(fetchStudentOverview());
    void dispatch(fetchExamSubmissions());
    void dispatch(fetchHomeworkList(DASHBOARD_HOMEWORK_FILTERS));
  }, [active, dispatch]);

  const learning = useMemo(() => summarizeLearning(overview.progress), [overview.progress]);
  const resumeCourseId = learning.continueCourse?.course;
  const courseLessons = useAppSelector((state) => resumeCourseId === undefined
    ? undefined
    : selectCourseLessons(state, resumeCourseId, 1)?.data?.results);

  useEffect(() => {
    if (active && resumeCourseId !== undefined) {
      void dispatch(fetchCourseLessons({ courseId: resumeCourseId, page: 1 }));
    }
  }, [active, dispatch, resumeCourseId]);

  const resumeLesson = useMemo(() => {
    if (!courseLessons?.length) return null;
    const lessonStatus = new Map(overview.progress.lessons.map(({ lesson, status }) => [lesson, status]));
    return courseLessons.find((lesson) => lesson.is_published && lessonStatus.get(lesson.id) === "in_progress")
      ?? courseLessons.find((lesson) => lesson.is_published && lessonStatus.get(lesson.id) !== "completed")
      ?? null;
  }, [courseLessons, overview.progress.lessons]);
  const examSummary = useMemo(() => summarizeExams(exams.items), [exams.items]);
  const homeworkSummary = useMemo(() => summarizeHomework(homework?.data), [homework?.data]);

  const retryOverview = useCallback(() => void dispatch(fetchStudentOverview({ force: true })), [dispatch]);
  const retryExams = useCallback(() => void dispatch(fetchExamSubmissions({ force: true })), [dispatch]);
  const retryHomework = useCallback(
    () => void dispatch(fetchHomeworkList({ ...DASHBOARD_HOMEWORK_FILTERS, force: true })),
    [dispatch],
  );

  return {
    session,
    user,
    activity,
    overview: {
      enrollmentCount: overview.enrollmentCount,
      learning,
      resumeLesson,
      // Placeholders hold the place of the numbers until the first answer.
      loading: !overview.lastFetched && overview.status !== "failed",
      error: overview.error,
      retry: retryOverview,
    },
    exams: {
      summary: examSummary,
      loading: !exams.lastFetched && exams.status !== "failed",
      error: exams.status === "failed" ? exams.error : null,
      retry: retryExams,
    },
    homework: {
      summary: homeworkSummary,
      /** When the list was read; deadlines count down from it. */
      fetchedAt: homework?.lastFetched ?? null,
      loading: !homework?.data && homework?.status !== "failed",
      error: homework?.status === "failed" && !homework.data ? homework.error : null,
      retry: retryHomework,
    },
  };
}

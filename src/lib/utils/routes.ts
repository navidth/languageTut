import { ROUTES } from "@/constants/routes";
import type { TutorScope } from "@/types/tutor";

export function coursePath(courseId: number | string) {
  return `${ROUTES.courses}/${courseId}`;
}

export function studentCoursePath(courseId: number, lessonId?: number) {
  const path = `${ROUTES.studentCourses}/${courseId}`;
  return lessonId === undefined ? path : `${path}#lesson-${lessonId}`;
}

/** `course` lets the test page offer that course for purchase on a 403. */
export function studentTestPath(testId: number, course?: number) {
  return course
    ? `${ROUTES.studentTests}/${testId}?course=${course}`
    : `${ROUTES.studentTests}/${testId}`;
}

export function studentExamResultPath(testId: number) {
  return `${ROUTES.studentTests}/${testId}/result`;
}

export function studentHomeworkDetailPath(homeworkId: number) {
  return `${ROUTES.studentHomework}/${homeworkId}`;
}

export function studentHomeworkPath(filters: { course?: number } = {}) {
  return filters.course
    ? `${ROUTES.studentHomework}?course=${filters.course}`
    : ROUTES.studentHomework;
}

export function tutorChatPath({ course, lesson }: TutorScope = {}) {
  const query = new URLSearchParams();
  if (course !== undefined) query.set("course", String(course));
  if (lesson !== undefined) query.set("lesson", String(lesson));
  return query.size ? `${ROUTES.ai}?${query}` : ROUTES.ai;
}

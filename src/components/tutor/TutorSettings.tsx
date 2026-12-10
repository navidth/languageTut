"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal, ModalHeader } from "flowbite-react";
import { LuRefreshCw } from "react-icons/lu";
import Pagination from "@/components/ui/Pagination";
import { FIELD_CLASS_NAME } from "@/constants/ui";
import type { useTutorConfig } from "@/hooks/useTutorConfig";
import { TUTOR_TITLE_LIMIT, tutorLanguages, tutorModels } from "@/lib/presentation/tutor";
import { getApiErrorMessage } from "@/lib/services/apiErrors";
import { coursesApi } from "@/lib/services/coursesApi";
import { studentApi } from "@/lib/services/studentApi";
import type { Paginated } from "@/types/api";
import type { Lesson } from "@/types/course";
import type { Enrollment } from "@/types/student";
import type { TutorConversationInput, TutorLanguage, TutorScope } from "@/types/tutor";

const dialogTheme = { content: { inner: "relative flex max-h-[90dvh] flex-col overflow-hidden rounded-2xl bg-card text-foreground dark:bg-card" } };

export default function TutorSettings({
  initial, existing, model, busy, error, onClose, onSave,
}: {
  initial: TutorConversationInput;
  existing: boolean;
  model: ReturnType<typeof useTutorConfig>;
  busy: boolean;
  error?: string;
  onClose: () => void;
  onSave: (value: TutorConversationInput) => void;
}) {
  const [values, setValues] = useState(initial);
  const models = model.config ? tutorModels(model.config) : [];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy) onSave({ ...values, title: values.title?.trim() || undefined });
  }

  return (
    <Modal show dir="rtl" size="lg" dismissible={!busy} onClose={() => { if (!busy) onClose(); }} theme={dialogTheme}>
      <ModalHeader className="border-border p-4">تنظیمات گفتگو</ModalHeader>
      <form className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-5" onSubmit={submit}>
        <label className="block text-sm font-bold">
          عنوان گفتگو
          <input value={values.title ?? ""} onChange={(event) => setValues({ ...values, title: event.target.value })} maxLength={TUTOR_TITLE_LIMIT} className={`${FIELD_CLASS_NAME} mt-1.5 font-normal`} dir="auto" placeholder="گفتگوی بدون عنوان" />
        </label>
        <label className="block text-sm font-bold">
          زبان پاسخ
          <select value={values.language ?? "auto"} onChange={(event) => setValues({ ...values, language: event.target.value as TutorLanguage })} className={`${FIELD_CLASS_NAME} mt-1.5 font-normal`}>
            {Object.entries(tutorLanguages).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        {existing ? (
          <p className="text-xs leading-6 text-muted-foreground">برای تغییر دوره یا درس، گفتگوی تازه‌ای بسازید.</p>
        ) : (
          <TutorContextPicker value={values} onChange={(scope) => setValues({ ...values, ...scope })} />
        )}
        <section className="rounded-xl border border-border p-3.5" aria-label="مدل دستیار">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold">مدل دستیار</p>
            {model.status === "ready" ? (
              <button type="button" disabled={model.refreshing} onClick={() => void model.refreshModels()} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted disabled:opacity-60">
                <LuRefreshCw className={`size-3.5 ${model.refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
                {model.refreshing ? "در حال به‌روزرسانی…" : "تازه‌سازی مدل‌ها"}
              </button>
            ) : model.status === "failed" && (
              <button type="button" onClick={model.retry} className="brand-link text-xs">تلاش دوباره</button>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-6 text-muted-foreground" dir="auto">
            {model.config?.model || (model.status === "loading" ? "در حال دریافت تنظیمات مدل…" : "مدل پیش‌فرض سرور")}
          </p>
          {models.length > 1 && <p className="break-words text-xs leading-6 text-muted-foreground" dir="auto">{models.join(" · ")}</p>}
          {(model.error || model.config?.model_status?.error) && <p role="alert" className="mt-1 text-xs text-destructive">{model.error || model.config?.model_status?.error}</p>}
        </section>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <button type="submit" disabled={busy} className="brand-button w-full rounded-xl px-4 py-2.5 text-sm disabled:opacity-60">ذخیره تنظیمات</button>
      </form>
    </Modal>
  );
}

function TutorContextPicker({ value, onChange }: { value: TutorScope; onChange: (scope: TutorScope) => void }) {
  const [coursePage, setCoursePage] = useState(1);
  const [lessonPage, setLessonPage] = useState(1);
  const [courses, setCourses] = useState<{ page: number; items?: Paginated<Enrollment>; error?: string }>();
  const [lessons, setLessons] = useState<{ page: number; course: number; items?: Paginated<Lesson>; error?: string }>();
  const courseId = value.course;

  useEffect(() => {
    let active = true;
    void studentApi.enrollments(coursePage).then(
      (items) => { if (active) setCourses({ page: coursePage, items }); },
      (error: unknown) => { if (active) setCourses({ page: coursePage, error: getApiErrorMessage(error) }); },
    );
    return () => { active = false; };
  }, [coursePage]);

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    void coursesApi.lessons(courseId, lessonPage).then(
      (items) => { if (active) setLessons({ page: lessonPage, course: courseId, items }); },
      (error: unknown) => { if (active) setLessons({ page: lessonPage, course: courseId, error: getApiErrorMessage(error) }); },
    );
    return () => { active = false; };
  }, [courseId, lessonPage]);

  const courseData = courses?.page === coursePage ? courses : undefined;
  const lessonData = lessons?.course === courseId && lessons?.page === lessonPage ? lessons : undefined;
  const courseResults = courseData?.items?.results ?? [];
  const lessonResults = lessonData?.items?.results.filter((lesson) => lesson.is_published) ?? [];

  return (
    <fieldset className="space-y-3 rounded-xl border border-border p-3">
      <legend className="px-1 text-sm font-bold">زمینهٔ یادگیری</legend>
      <label className="block text-xs font-bold">
        دوره
        <select value={courseId ?? ""} onChange={(event) => {
          setLessonPage(1);
          onChange({ course: Number(event.target.value) || undefined, lesson: undefined });
        }} className={`${FIELD_CLASS_NAME} mt-1 font-normal`}>
          <option value="">گفتگوی عمومی</option>
          {courseId && !courseResults.some(({ course }) => course === courseId) && <option value={courseId}>دورهٔ {courseId.toLocaleString("fa-IR")}</option>}
          {courseResults.map(({ course, course_title }) => <option key={course} value={course}>{course_title}</option>)}
        </select>
      </label>
      {!courseData && <p role="status" className="text-xs text-muted-foreground">در حال دریافت دوره‌ها…</p>}
      {courseData?.error && <p role="alert" className="text-xs text-destructive">{courseData.error}</p>}
      {courseData?.items && <Pagination {...courseData.items} currentPage={coursePage} resultsCount={courseResults.length} onPageChange={setCoursePage} ariaLabel="صفحه‌های دوره‌ها" className="mt-2!" />}

      {courseId && (
        <>
          <label className="block text-xs font-bold">
            درس
            <select value={value.lesson ?? ""} onChange={(event) => onChange({ course: courseId, lesson: Number(event.target.value) || undefined })} className={`${FIELD_CLASS_NAME} mt-1 font-normal`}>
              <option value="">همه درس‌های دوره</option>
              {value.lesson && !lessonResults.some(({ id }) => id === value.lesson) && <option value={value.lesson}>درس {value.lesson.toLocaleString("fa-IR")}</option>}
              {lessonResults.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
            </select>
          </label>
          {!lessonData && <p role="status" className="text-xs text-muted-foreground">در حال دریافت درس‌ها…</p>}
          {lessonData?.error && <p role="alert" className="text-xs text-destructive">{lessonData.error}</p>}
          {lessonData?.items && <Pagination {...lessonData.items} currentPage={lessonPage} resultsCount={lessonData.items.results.length} onPageChange={setLessonPage} ariaLabel="صفحه‌های درس‌ها" className="mt-2!" />}
        </>
      )}
    </fieldset>
  );
}

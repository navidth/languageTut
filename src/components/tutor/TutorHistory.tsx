import { LuMessageSquare, LuPlus } from "react-icons/lu";
import Pagination from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import type { useTutorChat } from "@/hooks/useTutorChat";
import { formatPersianDate } from "@/lib/utils/date";
import type { TutorConversation, TutorScope } from "@/types/tutor";

export default function TutorHistory({ chat, initialScope, onOpen, onNew }: {
  chat: ReturnType<typeof useTutorChat>;
  initialScope: TutorScope;
  onOpen: (conversation: TutorConversation) => void;
  onNew: () => void;
}) {
  const active = chat.thread?.conversation.id;
  const context = initialScope.course || initialScope.lesson;
  const filtered = Boolean(chat.scope.course || chat.scope.lesson);
  const data = chat.list?.data;

  return (
    <div className="flex min-h-0 flex-1 flex-col p-3.5">
      <button type="button" onClick={onNew} disabled={Boolean(chat.pending)} className="flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#204552] px-3 py-2 text-sm font-bold text-white hover:bg-[#173642] disabled:opacity-60">
        <LuPlus className="size-4" aria-hidden="true" /> گفتگوی تازه
      </button>
      <div className="mt-5 flex shrink-0 flex-wrap items-center justify-between gap-2 px-1">
        <h2 className="text-xs font-bold text-muted-foreground">تاریخچهٔ گفتگو</h2>
        {context && (
          <button type="button" onClick={() => chat.filterHistory(filtered ? {} : initialScope)} className="rounded-md px-1.5 py-1 text-[11px] font-bold text-brand-secondary hover:bg-muted dark:text-brand-accent">
            {filtered ? "نمایش همه" : "همین زمینه"}
          </button>
        )}
      </div>
      <div className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {!chat.list && <div aria-label="در حال دریافت گفتگوها" className="space-y-2"><Skeleton className="h-12" /><Skeleton className="h-12" /></div>}
        {chat.list?.error && (
          <div className="rounded-xl bg-muted p-3 text-xs leading-6 text-muted-foreground" role="alert">
            {chat.list.error} <button type="button" onClick={chat.reloadList} className="brand-link">تلاش دوباره</button>
          </div>
        )}
        {data?.results.length === 0 && <p className="px-1 text-xs leading-6 text-muted-foreground">هنوز گفتگویی در این فهرست نیست.</p>}
        {data && (
          <ul className="space-y-1">
            {data.results.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={Boolean(chat.pending)}
                  aria-current={active === item.id ? "true" : undefined}
                  onClick={() => onOpen(item)}
                  className={`flex w-full min-w-0 items-center gap-2.5 rounded-xl border px-2.5 py-2.5 text-start disabled:opacity-65 ${active === item.id ? "border-border bg-secondary-soft" : "border-transparent hover:bg-muted"}`}
                >
                  <LuMessageSquare className="size-4 shrink-0 text-brand-secondary dark:text-brand-accent" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <strong dir="auto" className="block truncate text-xs leading-5">{item.title?.trim() || "گفتگوی بدون عنوان"}</strong>
                    <span dir="auto" className="block truncate text-[11px] text-muted-foreground">{item.lesson_title || item.course_title || formatPersianDate(item.updated_at, { month: "short", day: "numeric" })}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {data && <Pagination currentPage={chat.page} count={data.count} resultsCount={data.results.length} next={data.next} previous={data.previous} onPageChange={chat.setPage} loading={Boolean(chat.pending)} siblingCount={0} ariaLabel="صفحه‌های گفتگو" className="mt-3!" />}
    </div>
  );
}

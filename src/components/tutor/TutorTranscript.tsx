import { useEffect, useRef } from "react";
import { LuBookOpen, LuClipboardPenLine, LuMessageCircle, LuSparkles } from "react-icons/lu";
import AsyncState from "@/components/ui/AsyncState";
import type { useTutorChat } from "@/hooks/useTutorChat";
import { tutorCitations } from "@/lib/presentation/tutor";
import type { TutorMessage } from "@/types/tutor";

const prompts = [
  { icon: LuMessageCircle, title: "تمرین مکالمه", prompt: "با من یک مکالمهٔ کوتاه انگلیسی شروع کن و بعد از هر پاسخ، نکته‌ای برای بهتر شدن بگو." },
  { icon: LuClipboardPenLine, title: "بازبینی نوشته", prompt: "می‌خواهم یک متن انگلیسی بنویسم. موضوع کوتاهی پیشنهاد بده و پس از ارسال متن، آن را بررسی کن." },
  { icon: LuBookOpen, title: "توضیح گرامر", prompt: "تفاوت Present Perfect و Past Simple را با مثال‌های کاربردی توضیح بده." },
];

function TutorMark({ large = false }: { large?: boolean }) {
  return <span className={`grid shrink-0 place-items-center rounded-xl bg-[#204552] text-white ${large ? "size-12" : "size-8"}`}><LuSparkles className={large ? "size-6 text-[#ffd1a7]" : "size-4"} aria-hidden="true" /></span>;
}

function Message({ message }: { message: TutorMessage }) {
  const tutor = message.role === "assistant";
  const citations = tutorCitations(message.citations);

  return (
    <article aria-label={tutor ? "پاسخ دستیار" : "پیام شما"} className={`flex min-w-0 items-start gap-2.5 ${tutor ? "justify-start" : "justify-end"}`}>
      {tutor && <TutorMark />}
      <div className={`min-w-0 rounded-2xl px-3.5 py-3 sm:px-4 ${tutor ? "w-full max-w-[43rem] rounded-ss-sm border border-border bg-card" : "max-w-[85%] rounded-se-sm bg-secondary-soft"}`}>
        <p dir="auto" className="whitespace-pre-wrap break-words text-sm leading-7 text-foreground">{message.content}</p>
        {tutor && message.is_complete === false && <p className="mt-2 text-xs text-muted-foreground">این پاسخ نیمه‌تمام ذخیره شده است.</p>}
        {tutor && citations.length > 0 && (
          <details className="mt-3 border-t border-border pt-2.5">
            <summary className="cursor-pointer text-xs font-bold text-brand-secondary dark:text-brand-accent">منابع پاسخ ({citations.length.toLocaleString("fa-IR")})</summary>
            <ol className="mt-2 list-decimal space-y-2 ps-4 text-xs leading-6 text-muted-foreground">
              {citations.map((source) => (
                <li key={source.number}>
                  {source.url ? <a href={source.url} target="_blank" rel="noreferrer" className="brand-link break-all" dir="auto">{source.title || source.url}</a> : <strong dir="auto">{source.title || `منبع ${source.number.toLocaleString("fa-IR")}`}</strong>}
                  {source.detail && <p dir="auto" className="break-words">{source.detail}</p>}
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </article>
  );
}

export default function TutorTranscript({ chat, scoped, onPrompt }: {
  chat: ReturnType<typeof useTutorChat>;
  scoped: boolean;
  onPrompt: (text: string) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const history = chat.thread?.history;
  const historyError = chat.thread?.historyError;
  const latest = history?.messages.at(-1)?.id;
  const id = chat.thread?.conversation.id;
  const pendingText = chat.pendingText;

  useEffect(() => {
    const element = scroller.current;
    if (element && (latest !== undefined || pendingText)) element.scrollTop = element.scrollHeight;
  }, [latest, pendingText, id]);

  return (
    <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-smooth">
      {chat.thread && !history && (
        <AsyncState className="mx-auto mt-5 max-w-xl" message={historyError || "در حال دریافت پیام‌ها…"} retry={historyError ? () => { if (chat.thread) chat.openConversation(chat.thread.conversation); } : undefined} />
      )}
      {(!chat.thread || history) && !history?.messages.length && !pendingText && (
        <div className="mx-auto flex min-h-full max-w-[43rem] flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
          <TutorMark large />
          <h2 className="mt-4 text-xl font-black leading-snug sm:text-3xl">امروز چه چیزی تمرین کنیم؟</h2>
          <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">{scoped ? "دربارهٔ درس یا دورهٔ انتخابی سؤال بپرسید یا موضوعی را برای تمرین مطرح کنید." : "از دستیار زبان سؤال بپرسید، مکالمه تمرین کنید یا برای نوشته‌تان بازخورد بگیرید."}</p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-3">
            {prompts.map(({ icon: Icon, title, prompt }) => (
              <li key={title}>
                <button type="button" disabled={Boolean(chat.pending)} onClick={() => onPrompt(prompt)} className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-start text-xs font-bold hover:bg-secondary-soft disabled:opacity-60 sm:py-3">
                  <Icon className="size-4 shrink-0 text-brand-secondary dark:text-brand-accent" aria-hidden="true" /> {title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {(Boolean(history?.messages.length) || Boolean(pendingText)) && (
        <div className="mx-auto max-w-[55rem] space-y-4 px-3 py-5 sm:px-5 sm:py-7" role="log" aria-label="پیام‌های گفتگو">
          {history?.hasOlder && (
            <button type="button" disabled={Boolean(chat.pending)} onClick={() => void chat.loadOlder()} className="mx-auto block rounded-lg border border-border bg-card px-3 py-2 text-xs font-bold hover:bg-muted disabled:opacity-60">
              {chat.pending === "older" ? "در حال دریافت…" : "نمایش پیام‌های قدیمی‌تر"}
            </button>
          )}
          {history?.messages.map((message) => <Message key={message.id} message={message} />)}
          {pendingText && (
            <>
              <div className="flex justify-end"><p dir="auto" className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-se-sm bg-secondary-soft px-3.5 py-3 text-sm leading-7">{pendingText}</p></div>
              <p className="flex items-center gap-2 text-xs text-muted-foreground" role="status"><TutorMark /> در حال آماده‌کردن پاسخ…</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

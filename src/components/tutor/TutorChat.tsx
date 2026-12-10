"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Modal, ModalHeader } from "flowbite-react";
import { LuArrowUp, LuEllipsis, LuLayoutDashboard, LuMessageSquare, LuPaperclip, LuRotateCcw, LuSettings, LuSparkles, LuTrash2 } from "react-icons/lu";
import LoginPrompt from "@/components/auth/LoginPrompt";
import BrandMark from "@/components/ui/BrandMark";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import HeaderMenu, { headerMenuItemClassName, headerMenuPanelClassName } from "@/components/ui/HeaderMenu";
import UserDropdown from "@/components/ui/UserDropdown";
import { ROUTES } from "@/constants/routes";
import { useSessionState } from "@/hooks/useSessionState";
import { useTutorChat } from "@/hooks/useTutorChat";
import { useTutorConfig } from "@/hooks/useTutorConfig";
import { TUTOR_MESSAGE_LIMIT, tutorLanguages } from "@/lib/presentation/tutor";
import { useAppSelector } from "@/store/hooks";
import type { TutorConversation, TutorConversationInput, TutorScope } from "@/types/tutor";
import TutorFiles from "./TutorFiles";
import TutorHistory from "./TutorHistory";
import TutorSettings from "./TutorSettings";
import TutorTranscript from "./TutorTranscript";
import styles from "./tutor.module.css";

const iconButton = "grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50";
type Confirmation = { kind: "reset" | "delete" } | { kind: "attachment"; id: number };

export default function TutorChat({ initialScope }: { initialScope: TutorScope }) {
  const session = useSessionState();
  const user = useAppSelector((state) => state.auth.user);

  return (
    <div className={`${styles.shell} flex h-dvh flex-col overflow-hidden`}>
      <header className="relative z-20 flex min-h-15 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark variant="wordmark" prefetch={false} className="max-w-[7rem] [&_img]:h-auto [&_img]:max-w-full dark:[&_img]:brightness-0 dark:[&_img]:invert sm:max-w-36" />
          <span className="hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
          <h1 className="truncate text-xs font-bold sm:text-sm">دستیار زبان</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link href={ROUTES.studentDashboard} prefetch={false} aria-label="داشبورد دانش‌آموز" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-bold hover:bg-muted">
            <LuLayoutDashboard className="size-4" aria-hidden="true" /> <span className="hidden sm:inline">داشبورد</span>
          </Link>
          {user && <UserDropdown compact />}
        </div>
      </header>
      {session === "authenticated" && user ? (
        <TutorWorkspace key={`${user.id}:${initialScope.course ?? ""}:${initialScope.lesson ?? ""}`} initialScope={initialScope} />
      ) : (
        <main className="grid min-h-0 flex-1 place-items-center overflow-y-auto p-4 sm:p-8">
          <div className="grid w-full max-w-4xl overflow-hidden rounded-[1.25rem] border border-border bg-card sm:grid-cols-2">
            <div className="flex flex-col justify-center bg-[#173642] p-6 text-white sm:p-9">
              <span className="mb-4 grid size-11 place-items-center rounded-xl bg-white/10 text-[#ffd1a7]"><LuSparkles className="size-6" aria-hidden="true" /></span>
              <h2 className="text-2xl font-black leading-snug sm:text-3xl">زبان را با گفتگو تمرین کنید</h2>
              <p className="mt-3 text-sm leading-7 text-[#c8dce2]">به فارسی یا انگلیسی تمرین کنید، دربارهٔ درس‌های دوره سؤال بپرسید و برای نوشته‌تان بازخورد بگیرید.</p>
            </div>
            <div className="grid place-items-center p-4 sm:p-6">
              {session === "anonymous" ? <LoginPrompt intent="tutor" message="برای استفاده از دستیار زبان و ذخیرهٔ گفتگوها، وارد حساب کاربری شوید." className="w-full border-0! p-3!" /> : <p role="status" className="px-4 py-8 text-sm text-muted-foreground">در حال بررسی حساب کاربری…</p>}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

function TutorWorkspace({ initialScope }: { initialScope: TutorScope }) {
  const chat = useTutorChat(initialScope);
  const model = useTutorConfig();
  const [dialog, setDialog] = useState<"history" | "settings" | "files" | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [text, setText] = useState("");
  const composer = useRef<HTMLTextAreaElement>(null);
  const conversation = chat.thread?.conversation;
  const settings = conversation ? { title: conversation.title, language: conversation.language ?? "auto", course: conversation.course ?? undefined, lesson: conversation.lesson ?? undefined } : chat.draft;
  const scoped = Boolean(settings.course || settings.lesson);
  const busy = Boolean(chat.pending);
  const loadingHistory = Boolean(chat.thread && !chat.thread.history);
  const chatTitle = conversation?.title?.trim() || chat.draft.title?.trim() || (conversation ? "گفتگوی بدون عنوان" : "گفتگوی تازه");
  const context = conversation?.lesson_title || conversation?.course_title || (settings.lesson ? `درس ${settings.lesson.toLocaleString("fa-IR")}` : settings.course ? `دورهٔ ${settings.course.toLocaleString("fa-IR")}` : "گفتگوی عمومی");

  function newConversation() {
    chat.newConversation();
    setText("");
    setDialog(null);
  }

  function openConversation(item: TutorConversation) {
    if (item.id !== conversation?.id) {
      chat.openConversation(item);
      setText("");
    }
    setDialog(null);
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || loadingHistory || !text.trim() || text.length > TUTOR_MESSAGE_LIMIT) return;
    const sent = text;
    setText("");
    if (!await chat.send(sent)) setText(sent);
  }

  async function save(settings: TutorConversationInput) {
    if (await chat.saveSettings(settings)) setDialog(null);
  }

  async function confirmAction() {
    if (!confirmation) return;
    const ok = confirmation.kind === "attachment" ? await chat.removeAttachment(confirmation.id) : await chat.changeConversation(confirmation.kind);
    setConfirmation(null);
    if (confirmation.kind === "attachment") setDialog("files");
    if (ok && confirmation.kind === "delete") setText("");
  }

  function showDialog(next: "history" | "settings" | "files") {
    chat.clearError();
    setDialog(next);
  }

  const historyProps = { chat, initialScope, onOpen: openConversation, onNew: newConversation };
  const canReset = Boolean(model.config || chat.thread?.files.status === "ready");

  return (
    <main className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[17rem_minmax(0,1fr)] lg:grid-cols-[19rem_minmax(0,1fr)]" aria-label="گفتگو با دستیار زبان">
      <aside className="hidden min-h-0 flex-col border-e border-border bg-card md:flex" aria-label="تاریخچهٔ دستیار"><TutorHistory {...historyProps} /></aside>
      <section className="flex min-h-0 min-w-0 flex-col">
        <header className="flex min-h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 py-2 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button type="button" className={`${iconButton} md:hidden`} aria-label="تاریخچهٔ گفتگو" onClick={() => showDialog("history")}>
              <LuMessageSquare className="size-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold leading-6" dir="auto">{chatTitle}</h2>
              <p className="truncate text-[11px] leading-5 text-muted-foreground"><bdi dir="auto">{context}</bdi> · {tutorLanguages[settings.language ?? "auto"]}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button type="button" aria-label="تنظیمات گفتگو" disabled={busy || loadingHistory} onClick={() => showDialog("settings")} className={iconButton}>
              <LuSettings className="size-4" aria-hidden="true" />
            </button>
            {conversation && !busy && !loadingHistory && (
              <HeaderMenu id="tutor-actions" ariaLabel="عملیات گفتگو" triggerClassName={iconButton} menuClassName={headerMenuPanelClassName} label={<LuEllipsis className="size-5" aria-hidden="true" />}>
                <ul role="none" className="py-1">
                  {canReset && (
                    <li role="none"><button type="button" role="menuitem" tabIndex={-1} onClick={() => setConfirmation({ kind: "reset" })} className={`${headerMenuItemClassName} flex items-center gap-2`}><LuRotateCcw className="size-4" aria-hidden="true" /> پاک‌کردن محتوا</button></li>
                  )}
                  <li role="none"><button type="button" role="menuitem" tabIndex={-1} onClick={() => setConfirmation({ kind: "delete" })} className={`${headerMenuItemClassName} flex items-center gap-2 text-destructive`}><LuTrash2 className="size-4" aria-hidden="true" /> حذف گفتگو</button></li>
                </ul>
              </HeaderMenu>
            )}
          </div>
        </header>

        <TutorTranscript chat={chat} scoped={scoped} onPrompt={(prompt) => { setText(prompt); composer.current?.focus(); }} />

        <div className="shrink-0 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-1.5 sm:px-5">
          {chat.operationError && !dialog && <p role="alert" className="mx-auto mb-2 max-w-[52rem] rounded-xl border border-border bg-card px-3 py-2.5 text-xs leading-6 text-destructive">{chat.operationError}</p>}
          <form onSubmit={send} className="mx-auto flex max-w-[52rem] items-end gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-sm sm:gap-2 sm:p-2">
            <button type="button" aria-label="پیوست فایل" disabled={busy || loadingHistory} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-muted-foreground hover:bg-muted disabled:opacity-50 max-sm:order-2" onClick={() => showDialog("files")}>
              <LuPaperclip className="size-5" aria-hidden="true" />
            </button>
            <textarea
              ref={composer}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              dir={text.trim() ? "auto" : "rtl"}
              aria-label="پیام شما"
              maxLength={TUTOR_MESSAGE_LIMIT}
              placeholder="پیام‌تان را بنویسید…"
              disabled={busy || loadingHistory}
              rows={2}
              className="min-h-10 min-w-0 flex-1 resize-none rounded-lg bg-card px-2 py-2 text-start text-base leading-6 text-foreground placeholder:text-muted-foreground max-sm:order-3 sm:text-sm"
            />
            <button type="submit" aria-label="ارسال پیام" disabled={busy || loadingHistory || !text.trim()} className="brand-button grid size-10 shrink-0 place-items-center rounded-xl disabled:cursor-not-allowed disabled:opacity-55 max-sm:order-1">
              <LuArrowUp className="size-5" aria-hidden="true" />
            </button>
          </form>
          {text.length >= TUTOR_MESSAGE_LIMIT * 0.9 && <p className="mx-auto mt-1 max-w-[52rem] text-end text-[11px] text-muted-foreground">{text.length.toLocaleString("fa-IR")} / {TUTOR_MESSAGE_LIMIT.toLocaleString("fa-IR")}</p>}
        </div>
      </section>

      {dialog === "history" && (
        <Modal show dir="rtl" dismissible onClose={() => setDialog(null)} size="md">
          <ModalHeader className="border-border bg-card p-4 dark:bg-card">گفتگوها</ModalHeader>
          <div className="flex max-h-[65dvh] min-h-52 flex-col bg-card dark:bg-card"><TutorHistory {...historyProps} /></div>
        </Modal>
      )}
      {dialog === "settings" && <TutorSettings initial={settings} existing={Boolean(conversation)} model={model} busy={busy} error={chat.operationError} onClose={() => setDialog(null)} onSave={(value) => void save(value)} />}
      {dialog === "files" && (
        <TutorFiles config={model.config} configLoading={model.status === "loading"} files={chat.thread?.files} progress={chat.uploadProgress} busy={busy} uploading={chat.pending === "upload"} error={chat.operationError}
          onClose={() => setDialog(null)} onUpload={chat.upload} onRetry={chat.reloadFiles} onRemove={(id) => { setDialog(null); setConfirmation({ kind: "attachment", id }); }} />
      )}
      <ConfirmDialog
        open={Boolean(confirmation)}
        title={confirmation?.kind === "reset" ? "پاک‌کردن محتوای گفتگو" : confirmation?.kind === "attachment" ? "حذف پیوست" : "حذف گفتگو"}
        description={confirmation?.kind === "reset" ? "همهٔ پیام‌ها و پیوست‌های این گفتگو پاک می‌شوند. عنوان و تنظیمات گفتگو حفظ می‌شود." : confirmation?.kind === "attachment" ? "این فایل از پاسخ‌های بعدی گفتگو کنار گذاشته می‌شود." : "گفتگو و تاریخچهٔ آن از حساب شما حذف می‌شود."}
        confirmLabel={confirmation?.kind === "reset" ? "پاک کردن" : "حذف"}
        loading={busy}
        onCancel={() => { if (confirmation?.kind === "attachment") setDialog("files"); setConfirmation(null); }}
        onConfirm={() => void confirmAction()}
      />
    </main>
  );
}

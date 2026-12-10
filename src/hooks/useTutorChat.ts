"use client";

import { useEffect, useRef, useState } from "react";
import { mergeTutorMessages, TUTOR_MESSAGE_LIMIT, tutorUploadKind } from "@/lib/presentation/tutor";
import { getApiErrorMessage, normalizeApiError } from "@/lib/services/apiErrors";
import { tutorApi } from "@/lib/services/tutorApi";
import type { Paginated } from "@/types/api";
import type { TutorAttachment, TutorConversation, TutorConversationInput, TutorMessage, TutorScope } from "@/types/tutor";

type History = { messages: TutorMessage[]; oldestPage: number; hasOlder: boolean };
type Files = { items: TutorAttachment[]; status: "unverified" | "loading" | "ready" | "unavailable" | "failed"; error?: string };
type Thread = {
  conversation: TutorConversation;
  history: History | null;
  historyError?: string;
  files: Files;
};
type Operation = "send" | "upload" | "files" | "settings" | "delete" | "reset" | "older";

const emptyHistory: History = { messages: [], oldestPage: 1, hasOlder: false };

async function latestHistory(id: number, signal: AbortSignal): Promise<History> {
  const first = await tutorApi.messages(id, 1, signal);
  const last = first.next && first.results.length ? Math.max(2, Math.ceil(first.count / first.results.length)) : 1;
  if (last === 1) return { messages: first.results, oldestPage: 1, hasOlder: false };
  try {
    const result = await tutorApi.messages(id, last, signal);
    return { messages: result.results, oldestPage: last, hasOlder: true };
  } catch (error) {
    // A concurrent reset can remove the last page after the first read.
    if (normalizeApiError(error).status !== 404) throw error;
    const result = await tutorApi.messages(id, 1, signal);
    return { messages: result.results, oldestPage: 1, hasOlder: false };
  }
}

export function useTutorChat(initialScope: TutorScope) {
  const [scope, setScope] = useState(initialScope);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [list, setList] = useState<{ key: string; data?: Paginated<TutorConversation>; error?: string }>();
  const [thread, setThread] = useState<Thread | null>(null);
  const [draft, setDraft] = useState<TutorConversationInput>({ ...initialScope, language: "auto" });
  const [pending, setPending] = useState<Operation | null>(null);
  const [operationError, setOperationError] = useState<string>();
  const [pendingText, setPendingText] = useState<string>();
  const [uploadProgress, setUploadProgress] = useState(0);
  const readRequest = useRef<AbortController | null>(null);
  const operation = useRef<AbortController | null>(null);
  const { course, lesson } = scope;
  const listKey = `${course ?? ""}:${lesson ?? ""}:${page}:${revision}`;

  useEffect(() => {
    const request = new AbortController();
    void tutorApi.list({ course, lesson }, page, request.signal).then(
      (data) => { if (!request.signal.aborted) setList({ key: listKey, data }); },
      (error: unknown) => {
        if (!request.signal.aborted) setList({ key: listKey, error: getApiErrorMessage(error, "تاریخچهٔ گفتگو دریافت نشد.") });
      },
    );
    return () => request.abort();
  }, [course, lesson, page, listKey]);

  useEffect(() => () => {
    readRequest.current?.abort();
    operation.current?.abort();
  }, []);

  function updateThread(id: number, update: (current: Thread) => Thread) {
    setThread((current) => current?.conversation.id === id ? update(current) : current);
  }

  async function loadFiles(id: number, signal: AbortSignal) {
    try {
      const items = await tutorApi.attachments(id, signal);
      if (!signal.aborted) updateThread(id, (current) => ({ ...current, files: { items, status: "ready" } }));
    } catch (error) {
      if (signal.aborted) return;
      const reason = normalizeApiError(error);
      if (reason.status === 404 || reason.status === 405) {
        updateThread(id, (current) => ({ ...current, files: { items: [], status: "unavailable" } }));
      } else {
        updateThread(id, (current) => ({ ...current, files: { ...current.files, status: "failed", error: reason.message } }));
      }
    }
  }

  function openConversation(conversation: TutorConversation) {
    if (operation.current) return;
    readRequest.current?.abort();
    const request = new AbortController();
    readRequest.current = request;
    const id = conversation.id;
    setOperationError(undefined);
    setThread({ conversation, history: null, files: { items: [], status: "loading" } });
    void Promise.all([tutorApi.get(id, request.signal).catch(() => conversation), latestHistory(id, request.signal)]).then(
      ([details, history]) => { if (!request.signal.aborted) updateThread(id, (current) => ({ ...current, conversation: details, history })); },
      (error: unknown) => {
        if (!request.signal.aborted) updateThread(id, (current) => ({ ...current, historyError: getApiErrorMessage(error, "پیام‌های گفتگو دریافت نشد.") }));
      },
    );
    void loadFiles(id, request.signal);
  }

  function newConversation() {
    if (operation.current) return;
    readRequest.current?.abort();
    setThread(null);
    setDraft({ ...initialScope, language: "auto" });
    setOperationError(undefined);
  }

  function reloadList() { setRevision((value) => value + 1); }

  function filterHistory(nextScope: TutorScope) {
    setPage(1);
    setScope(nextScope);
  }

  async function run(kind: Operation, work: (signal: AbortSignal) => Promise<void>) {
    if (operation.current) return false;
    const request = new AbortController();
    operation.current = request;
    setPending(kind);
    setOperationError(undefined);
    try {
      await work(request.signal);
      return !request.signal.aborted;
    } catch (error) {
      if (!request.signal.aborted) setOperationError(getApiErrorMessage(error, "درخواست انجام نشد."));
      return false;
    } finally {
      if (operation.current === request) operation.current = null;
      if (!request.signal.aborted) setPending(null);
    }
  }

  async function ensureConversation(signal: AbortSignal) {
    if (thread) return thread.conversation.id;
    const conversation = await tutorApi.create(draft, signal);
    if (!signal.aborted) {
      setThread({ conversation, history: emptyHistory, files: { items: [], status: "unverified" } });
      setPage(1);
      reloadList();
    }
    return conversation.id;
  }

  function send(text: string) {
    const content = text.trim();
    if (!content || content.length > TUTOR_MESSAGE_LIMIT || (thread && !thread.history)) return Promise.resolve(false);

    return run("send", async (signal) => {
      setPendingText(content);
      try {
        const id = await ensureConversation(signal);
        let turn;
        try {
          turn = await tutorApi.send(id, content, signal);
        } catch (error) {
          // A timeout or dropped connection can happen after the server saves a turn.
          if (!signal.aborted && normalizeApiError(error).retryable) {
            const history = await latestHistory(id, signal).catch(() => null);
            const knownIds = new Set(thread?.history?.messages.map((message) => message.id));
            const saved = history?.messages.find((message) => !knownIds.has(message.id) && message.role === "user" && message.content === content);
            if (history && !signal.aborted) {
              updateThread(id, (current) => ({ ...current, history }));
              reloadList();
              if (saved) {
                const reply = history.messages[history.messages.indexOf(saved) + 1];
                if (reply?.role !== "assistant") setOperationError("پیام ذخیره شد. پاسخ دستیار هنوز در تاریخچه نیست.");
                return;
              }
            }
          }
          throw error;
        }
        if (signal.aborted) return;
        updateThread(id, (current) => {
          const history = current.history ?? emptyHistory;
          return { ...current, history: { ...history, messages: mergeTutorMessages(history.messages, [turn.user_message, turn.assistant_message]) } };
        });
        reloadList();
      } finally {
        if (!signal.aborted) setPendingText(undefined);
      }
    });
  }

  function saveSettings(settings: TutorConversationInput) {
    if (!thread) {
      setDraft(settings);
      return Promise.resolve(true);
    }

    const { id } = thread.conversation;
    return run("settings", async (signal) => {
      const conversation = await tutorApi.update(id, { title: settings.title ?? "", language: settings.language }, signal);
      if (!signal.aborted) {
        updateThread(id, (current) => ({ ...current, conversation }));
        reloadList();
      }
    });
  }

  function loadOlder() {
    if (!thread?.history?.hasOlder) return;
    const { id } = thread.conversation;
    const olderPage = thread.history.oldestPage - 1;
    return run("older", async (signal) => {
      const result = await tutorApi.messages(id, olderPage, signal);
      if (!signal.aborted) updateThread(id, (current) => {
        const newer = current.history ?? emptyHistory;
        const history = { messages: mergeTutorMessages(result.results, newer.messages), oldestPage: olderPage, hasOlder: Boolean(result.previous) };
        return { ...current, history };
      });
    });
  }

  function upload(file: File) {
    return run("upload", async (signal) => {
      setUploadProgress(0);
      const id = await ensureConversation(signal);
      const kind = tutorUploadKind(file);
      await tutorApi.upload(id, file, kind, (percent) => { if (!signal.aborted) setUploadProgress(percent); }, signal);
      await loadFiles(id, signal);
      if (kind === "media" && !signal.aborted) {
        try {
          const history = await latestHistory(id, signal);
          if (!signal.aborted) updateThread(id, (current) => ({ ...current, history }));
        } catch { /* The upload has succeeded and remains available through the attachment list. */ }
      }
      if (!signal.aborted) reloadList();
    });
  }

  function removeAttachment(attachmentId: number) {
    if (!thread) return Promise.resolve(false);
    const { id } = thread.conversation;
    return run("files", async (signal) => {
      await tutorApi.removeAttachment(id, attachmentId, signal);
      if (!signal.aborted) updateThread(id, (current) => ({ ...current, files: { ...current.files, items: current.files.items.filter((item) => item.id !== attachmentId) } }));
    });
  }

  function changeConversation(action: "reset" | "delete") {
    if (!thread) return Promise.resolve(false);
    const { id } = thread.conversation;
    return run(action, async (signal) => {
      if (action === "reset") {
        readRequest.current?.abort();
        await tutorApi.reset(id, signal);
        if (!signal.aborted) updateThread(id, (current) => ({ ...current, history: emptyHistory, files: { items: [], status: "ready" } }));
      } else {
        await tutorApi.remove(id, signal);
        if (!signal.aborted) {
          setThread(null);
          setDraft({ ...initialScope, language: "auto" });
          setPage(1);
        }
      }
      if (!signal.aborted) reloadList();
    });
  }

  return {
    list: list?.key === listKey ? list : undefined, page, scope, thread, draft, pending, operationError, pendingText, uploadProgress,
    setPage, filterHistory, reloadList, openConversation, newConversation, send, saveSettings, loadOlder, upload, removeAttachment,
    changeConversation, clearError: () => setOperationError(undefined),
    reloadFiles: () => { if (thread) void run("files", (signal) => loadFiles(thread.conversation.id, signal)); },
  };
}

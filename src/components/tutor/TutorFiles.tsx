"use client";

import { useState } from "react";
import { Modal, ModalHeader } from "flowbite-react";
import { LuFile, LuTrash2 } from "react-icons/lu";
import FileDropzone from "@/components/ui/FileDropzone";
import type { useTutorChat } from "@/hooks/useTutorChat";
import { attachmentName, tutorUploadKind, tutorUploadRule } from "@/lib/presentation/tutor";
import { formatFileSize } from "@/lib/utils/files";
import type { TutorConfig } from "@/types/tutor";

export default function TutorFiles({
  config, configLoading, files, progress, busy, uploading, error, onClose, onUpload, onRemove, onRetry,
}: {
  config: TutorConfig | null;
  configLoading: boolean;
  files?: NonNullable<ReturnType<typeof useTutorChat>["thread"]>["files"];
  progress: number;
  busy: boolean;
  uploading: boolean;
  error?: string;
  onClose: () => void;
  onUpload: (file: File) => Promise<boolean>;
  onRemove: (id: number) => void;
  onRetry: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const supported = files?.status !== "unavailable" && Boolean(config?.uploads || files?.status === "ready");
  const rule = file ? tutorUploadRule(config, tutorUploadKind(file), file) : undefined;
  const extension = file?.name.split(".").pop()?.toLowerCase();
  const validation = !file ? undefined : file.size === 0 ? "فایل انتخاب‌شده خالی است."
    : rule?.maxBytes && file.size > rule.maxBytes ? `حداکثر حجم مجاز ${formatFileSize(rule.maxBytes)} است.`
      : rule?.allowed.length && (!extension || !rule.allowed.includes(extension)) ? "پسوند این فایل در فهرست مجاز نیست." : undefined;
  const acceptedExtensions = [...new Set((["attachments", "media"] as const).flatMap((kind) => tutorUploadRule(config, kind).allowed))];

  return (
    <Modal show dir="rtl" size="lg" dismissible={!busy} onClose={() => { if (!busy) onClose(); }}>
      <ModalHeader className="border-border bg-card p-4 dark:bg-card">پیوست‌های گفتگو</ModalHeader>
      <div className="min-h-0 space-y-4 overflow-y-auto bg-card p-4 dark:bg-card sm:p-5">
        {files?.items.length ? (
          <ul className="divide-y divide-border rounded-xl border border-border px-3">
            {files.items.map((attachment) => (
              <li key={attachment.id} className="flex items-center gap-2 py-2.5">
                <LuFile className="size-4 shrink-0 text-brand-secondary dark:text-brand-accent" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-sm" dir="auto">{attachmentName(attachment)}</span>
                {(attachment.size ?? attachment.file_size) != null && <span className="text-xs text-muted-foreground">{formatFileSize(attachment.size ?? attachment.file_size)}</span>}
                <button type="button" disabled={busy} onClick={() => onRemove(attachment.id)} aria-label={`حذف ${attachmentName(attachment)}`} className="grid size-9 shrink-0 place-items-center rounded-lg text-destructive hover:bg-destructive-soft disabled:opacity-50">
                  <LuTrash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : supported && <p className="text-sm text-muted-foreground">هنوز فایلی به این گفتگو اضافه نشده است.</p>}

        {files?.status === "failed" && (
          <p role="alert" className="text-sm text-muted-foreground">{files.error} <button type="button" disabled={busy} onClick={onRetry} className="brand-link">تلاش دوباره</button></p>
        )}

        {supported ? (
          <>
            <FileDropzone id="tutor-file" file={file} onFileChange={setFile} disabled={busy || files?.status === "loading"} invalid={Boolean(validation)} hint={acceptedExtensions.length ? acceptedExtensions.join("، ") : "سند، تصویر، صوت یا ویدئو"} />
            {validation && <p role="alert" className="text-sm text-destructive">{validation}</p>}
            {uploading && <p role="status" className="text-sm text-muted-foreground">{progress >= 100 ? "در حال پردازش فایل…" : `بارگذاری ${progress.toLocaleString("fa-IR")}٪`}</p>}
            <button type="button" disabled={!file || Boolean(validation) || busy || files?.status === "loading"} onClick={async () => { if (file && await onUpload(file)) setFile(null); }} className="brand-button rounded-xl px-4 py-2.5 text-sm disabled:opacity-50">بارگذاری فایل</button>
          </>
        ) : <p className="text-sm leading-7 text-muted-foreground">{configLoading || files?.status === "loading" ? "در حال بررسی امکان بارگذاری…" : "بارگذاری پیوست در نسخهٔ فعلی سرور در دسترس نیست."}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
    </Modal>
  );
}

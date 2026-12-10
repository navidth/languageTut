import type { TutorAttachment, TutorConfig, TutorLanguage, TutorMessage, TutorScope } from "@/types/tutor";

export const TUTOR_MESSAGE_LIMIT = 4000;
export const TUTOR_TITLE_LIMIT = 255;

export const tutorLanguages: Record<TutorLanguage, string> = {
  auto: "زبان پیام من",
  fa: "فارسی",
  en: "انگلیسی",
};

export function tutorScopeFromQuery(query: Record<string, string | string[] | undefined>): TutorScope {
  function id(value: string | string[] | undefined) {
    if (typeof value !== "string" || !/^\d+$/.test(value)) return undefined;
    const number = Number(value);
    return Number.isSafeInteger(number) && number > 0 ? number : undefined;
  }

  return { course: id(query.course), lesson: id(query.lesson) };
}

export function mergeTutorMessages(existing: TutorMessage[], incoming: TutorMessage[]) {
  const messages = new Map([...existing, ...incoming].map((message) => [message.id, message]));
  return [...messages.values()].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id - b.id);
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function firstText(...values: unknown[]) {
  return values.find((value): value is string => typeof value === "string" && Boolean(value.trim()))?.trim();
}

export function attachmentName(file: TutorAttachment) {
  return firstText(file.name, file.filename, file.file_name, file.original_name) ?? "پیوست";
}

export function tutorCitations(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry, index) => {
    const fields = record(entry);
    const detail = firstText(fields.snippet, fields.excerpt, fields.quote, fields.text, typeof entry === "string" && entry);
    const title = firstText(fields.title, fields.source_title, fields.filename, typeof fields.source === "string" && fields.source);
    const candidate = firstText(fields.url, fields.source_url);
    const url = candidate && /^https?:\/\//i.test(candidate) ? candidate : undefined;
    if (!title && !detail && !url) return [];
    return [{ number: index + 1, title, detail, url }];
  });
}

export function tutorModels(config: TutorConfig) {
  const models = Array.isArray(config.models) ? config.models : Object.keys(record(config.model_details));
  const names = models.flatMap((model) => {
    const fields = record(model);
    const name = firstText(model, fields.id, fields.name, fields.model);
    return name ? [name] : [];
  });
  return [...new Set([config.model, ...names].filter((model): model is string => Boolean(model)))];
}

const mediaExtensions = /\.(?:aac|aif|aiff|amr|avi|flac|m4a|m4v|mkv|mov|mp3|mp4|mpeg|mpg|oga|ogg|ogv|opus|wav|webm|wma|wmv)$/i;

export function tutorUploadKind(file: File) {
  return /^(audio|video)\//.test(file.type) || mediaExtensions.test(file.name) ? "media" : "attachments";
}

function extensions(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase().replace(/^\./, "")).filter((item) => /^[\w+-]+$/.test(item)) : [];
}

export function tutorUploadRule(config: TutorConfig | null, kind: "attachments" | "media", file?: File) {
  const uploads = record(config?.uploads);
  const specific = kind === "media"
    ? file?.type.startsWith("video/") ? "video" : "audio"
    : file?.type.startsWith("image/") ? "images" : "documents";
  const grouped = record(uploads[kind]);
  const thatType = record(uploads[specific]);
  const values = [thatType, grouped, uploads];

  const allowed = values.map((rule) => extensions(rule.extensions ?? rule.allowed_extensions ?? rule.supported_extensions))
    .find((list) => list.length) ?? extensions(uploads[`${kind}_extensions`]);
  const maxBytes = [...values.map((rule) => rule.max_bytes ?? rule.max_file_size_bytes ?? rule.max_size_bytes), uploads[`max_${kind}_bytes`]]
    .find((limit): limit is number => typeof limit === "number" && Number.isFinite(limit) && limit > 0);

  return { allowed, maxBytes };
}

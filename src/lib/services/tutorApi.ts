import apiClient from "@/lib/services/apiClient";
import { ApiError } from "@/lib/services/apiErrors";
import type { Paginated, UploadProgressHandler } from "@/types/api";
import type {
  TutorAttachment, TutorConfig, TutorConversation, TutorConversationChanges, TutorConversationInput,
  TutorMessage, TutorModelStatus, TutorScope, TutorTurn,
} from "@/types/tutor";

const root = "/api/tutor/";
const conversations = `${root}conversations/`;
const conversation = (id: number) => `${conversations}${id}/`;

function pageOf<T>(data: T[] | Paginated<T>): Paginated<T> {
  return Array.isArray(data) ? { results: data, count: data.length, next: null, previous: null } : data;
}

export const tutorApi = {
  config: async (signal?: AbortSignal) =>
    (await apiClient.get<TutorConfig>(`${root}config/`, { signal })).data,

  refreshModels: async (signal?: AbortSignal) =>
    (await apiClient.post<{ started: boolean; model_status?: TutorModelStatus }>(`${root}models/refresh/`, {}, { signal })).data,

  list: async (scope: TutorScope, page: number, signal?: AbortSignal) =>
    pageOf((await apiClient.get<Paginated<TutorConversation> | TutorConversation[]>(conversations, { params: { ...scope, page }, signal })).data),

  create: async (data: TutorConversationInput, signal?: AbortSignal) =>
    (await apiClient.post<TutorConversation>(conversations, data, { signal })).data,

  get: async (id: number, signal?: AbortSignal) =>
    (await apiClient.get<TutorConversation>(conversation(id), { signal })).data,

  update: async (id: number, data: TutorConversationChanges, signal?: AbortSignal) =>
    (await apiClient.patch<TutorConversation>(conversation(id), data, { signal })).data,

  remove: async (id: number, signal?: AbortSignal) => {
    await apiClient.delete(conversation(id), { signal });
  },

  messages: async (id: number, page: number, signal?: AbortSignal) =>
    pageOf((await apiClient.get<Paginated<TutorMessage> | TutorMessage[]>(`${conversation(id)}messages/`, { params: { page }, signal })).data),

  send: async (id: number, content: string, signal?: AbortSignal) => {
    const { data } = await apiClient.post<TutorTurn>(`${conversation(id)}messages/`, { content, stream: false }, { signal, timeout: 120_000 });
    if (!data?.user_message || !data.assistant_message) {
      throw new ApiError({ kind: "server", retryable: true, message: "ساختار پاسخ دستیار کامل نبود." });
    }
    return data;
  },

  attachments: async (id: number, signal?: AbortSignal) =>
    (await apiClient.get<{ files: TutorAttachment[] }>(`${conversation(id)}attachments/`, { signal })).data.files,

  upload: async (id: number, file: File, kind: "attachments" | "media", onProgress: UploadProgressHandler, signal?: AbortSignal) => {
    const body = new FormData();
    body.append("file", file);
    await apiClient.post(`${conversation(id)}${kind}/`, body, {
      signal,
      timeout: 180_000,
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        if (event.total) onProgress(Math.min(100, Math.round(event.loaded / event.total * 100)));
      },
    });
  },

  removeAttachment: async (id: number, attachmentId: number, signal?: AbortSignal) => {
    await apiClient.delete(`${conversation(id)}attachments/${attachmentId}/`, { signal });
  },

  reset: async (id: number, signal?: AbortSignal) => {
    await apiClient.post(`${conversation(id)}reset/`, {}, { signal });
  },
};

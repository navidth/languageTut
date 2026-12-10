export type TutorLanguage = "auto" | "en" | "fa";

export type TutorScope = { course?: number; lesson?: number };

export type TutorConversation = {
  id: number;
  title?: string;
  language?: TutorLanguage;
  course?: number | null;
  course_title?: string;
  lesson?: number | null;
  lesson_title?: string;
  created_at: string;
  updated_at: string;
};

export type TutorConversationInput = TutorScope & { title?: string; language?: TutorLanguage };
export type TutorConversationChanges = Pick<TutorConversationInput, "title" | "language">;

export type TutorMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
  citations?: unknown;
  is_complete?: boolean;
  created_at: string;
};

export type TutorTurn = { user_message: TutorMessage; assistant_message: TutorMessage };

export type TutorAttachment = {
  id: number;
  name?: string;
  filename?: string;
  file_name?: string;
  original_name?: string;
  size?: number;
  file_size?: number;
  status?: string;
};

export type TutorModelStatus = { refreshing?: boolean; error?: string | null };

export type TutorConfig = {
  model?: string | null;
  models?: unknown;
  model_details?: unknown;
  model_status?: TutorModelStatus;
  uploads?: unknown;
};

import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/services/apiErrors";
import { buildPage } from "@/test/fixtures";
import { renderWithStore, testStudent } from "@/test/renderWithStore";
import TutorChat from "./TutorChat";

const api = vi.hoisted(() => ({
  config: vi.fn(), list: vi.fn(), create: vi.fn(), send: vi.fn(), upload: vi.fn(),
  messages: vi.fn(), attachments: vi.fn(),
}));

vi.mock("@/lib/services/tutorApi", () => ({ tutorApi: api }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/auth/AuthFlowProvider", () => ({ useAuthFlow: () => ({ startAuthFlow: vi.fn(), busy: false }) }));

const date = "2026-10-12T10:00:00Z";
const conversation = { id: 7, title: "", language: "auto", course: 15, lesson: 91, created_at: date, updated_at: date };

describe("TutorChat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    api.config.mockRejectedValue(new ApiError({ status: 404, kind: "not-found", message: "not found" }));
    api.list.mockResolvedValue(buildPage([]));
    api.create.mockResolvedValue(conversation);
    api.messages.mockResolvedValue(buildPage([]));
    api.attachments.mockResolvedValue([]);
  });

  it("keeps tutor history private until the user signs in", () => {
    renderWithStore(<TutorChat initialScope={{}} />);

    expect(screen.getByRole("button", { name: "ورود به حساب کاربری" })).toBeInTheDocument();
    expect(api.list).not.toHaveBeenCalled();
  });

  it("creates a scoped conversation and shows the returned sources with the older API", async () => {
    api.send.mockResolvedValue({
      user_message: { id: 1, role: "user", content: "Explain present perfect", created_at: date },
      assistant_message: { id: 2, role: "assistant", content: "Use have or has with the past participle.", created_at: date, citations: [{ title: "Course grammar", excerpt: "have + past participle" }] },
    });
    renderWithStore(<TutorChat initialScope={{ course: 15, lesson: 91 }} />, { user: testStudent });

    fireEvent.change(screen.getByRole("textbox", { name: "پیام شما" }), { target: { value: "Explain present perfect" } });
    await userEvent.click(screen.getByRole("button", { name: "ارسال پیام" }));

    expect(await screen.findByText("Use have or has with the past participle.")).toBeInTheDocument();
    expect(api.list).toHaveBeenCalledWith({ course: 15, lesson: 91 }, 1, expect.any(AbortSignal));
    expect(api.create).toHaveBeenCalledWith({ course: 15, lesson: 91, language: "auto" }, expect.any(AbortSignal));
    expect(api.send).toHaveBeenCalledWith(7, "Explain present perfect", expect.any(AbortSignal));
    await userEvent.click(screen.getByText(/منابع پاسخ/));
    expect(screen.getByText("Course grammar")).toBeVisible();
  });

  it("routes an audio upload to media processing and refreshes the attachments", async () => {
    api.config.mockResolvedValue({ uploads: { media: { extensions: ["mp3"], max_bytes: 4096 } } });
    api.upload.mockResolvedValue(undefined);
    api.attachments.mockResolvedValue([{ id: 3, name: "practice.mp3" }]);
    renderWithStore(<TutorChat initialScope={{}} />, { user: testStudent });

    await userEvent.click(screen.getByRole("button", { name: "پیوست فایل" }));
    const dialog = screen.getByRole("dialog", { name: "پیوست‌های گفتگو" });
    const file = new File(["audio"], "practice.mp3", { type: "audio/mpeg" });
    await userEvent.upload(within(dialog).getByLabelText(/فایل را اینجا رها کنید/), file);
    await userEvent.click(within(dialog).getByRole("button", { name: "بارگذاری فایل" }));

    expect(await within(dialog).findByRole("button", { name: "حذف practice.mp3" })).toBeInTheDocument();
    expect(api.upload).toHaveBeenCalledWith(7, file, "media", expect.any(Function), expect.any(AbortSignal));
    expect(api.attachments).toHaveBeenCalledWith(7, expect.any(AbortSignal));
  });
});

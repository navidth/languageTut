import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import StudentNavigation from "@/components/dashboard/navbar/StudentNavigation";
import { buildPage } from "@/test/fixtures";
import { renderWithStore, testStudent } from "@/test/renderWithStore";

const navigation = vi.hoisted(() => ({ pathname: "/student" }));
const skills = vi.hoisted(() => ({ list: vi.fn() }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname, useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/lib/services/skillsApi", () => ({ skillsApi: skills }));

function renderNavigation(user = testStudent) {
  return renderWithStore(<StudentNavigation><p>محتوای پنل</p></StudentNavigation>, { user });
}

describe("StudentNavigation", () => {
  beforeEach(() => {
    navigation.pathname = "/student";
    skills.list.mockResolvedValue(buildPage([]));
    vi.stubGlobal("innerWidth", 390);
  });

  afterEach(() => vi.unstubAllGlobals());

  it("keeps the active course route marked when the desktop sidebar is collapsed", async () => {
    vi.stubGlobal("innerWidth", 1440);
    navigation.pathname = "/student/all-courses/18";
    renderNavigation();
    const sidebar = screen.getByRole("navigation", { name: "ناوبری سایدبار" });

    await userEvent.click(screen.getByRole("button", { name: "فشرده کردن سایدبار" }));
    expect(screen.getByRole("button", { name: "باز کردن سایدبار" })).toHaveAttribute("aria-expanded", "false");
    expect(sidebar.closest("[data-sidebar]")).toHaveAttribute("data-sidebar", "compact");
    expect(within(sidebar).getByRole("link", { name: "همه دوره‌ها" })).toHaveAttribute("aria-current", "page");

    await userEvent.click(screen.getByRole("button", { name: "باز کردن سایدبار" }));
    expect(sidebar.closest("[data-sidebar]")).toHaveAttribute("data-sidebar", "expanded");
  });

  it("shows four dock actions and opens the full menu from More", async () => {
    renderNavigation();
    const dock = screen.getByRole("navigation", { name: "ناوبری پایین صفحه" });
    expect(within(dock).getAllByRole("link")).toHaveLength(3);
    expect(within(dock).getByRole("link", { name: "مرور کلی" })).toHaveAttribute("aria-current", "page");
    expect(within(dock).getByRole("link", { name: "دوره‌ها" })).toHaveAttribute("href", "/student/courses");
    expect(within(dock).getByRole("link", { name: "تمرین" })).toHaveAttribute("href", "/student/skills");

    const more = within(dock).getByRole("button", { name: "بیشتر" });
    await userEvent.click(more);
    const drawer = screen.getByRole("dialog", { name: "منوی ناوبری" });
    expect(within(drawer).getByRole("link", { name: "تکالیف" })).toHaveAttribute("href", "/student/homework");
    expect(within(drawer).getByRole("link", { name: "حساب کاربری دانش‌آموز آزمایشی" })).toHaveAttribute("href", "/student/profile");
    await waitFor(() => expect(within(drawer).getByRole("button", { name: "بستن منو" })).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(more).toHaveFocus();
  });

  it("uses backend skill IDs and marks only the specific skill active", async () => {
    navigation.pathname = "/student/skills/31";
    skills.list.mockResolvedValue(buildPage([{ id: 31, name: "speaking", order: 1 }]));
    renderNavigation();
    const toggle = screen.getByRole("button", { name: "باز کردن منوی ناوبری" });
    await userEvent.click(toggle);
    const drawer = screen.getByRole("dialog", { name: "منوی ناوبری" });

    const speaking = await within(drawer).findByRole("link", { name: "مکالمه" });
    expect(speaking).toHaveAttribute("href", "/student/skills/31");
    expect(speaking).toHaveAttribute("aria-current", "page");
    expect(within(drawer).getByRole("link", { name: "مهارت‌ها" })).not.toHaveAttribute("aria-current");

    await userEvent.click(within(drawer).getByRole("button", { name: "بستن منو" }));
    expect(toggle).toHaveFocus();
  });

  it("dismisses the mobile drawer when the viewport switches to the sidebar", async () => {
    renderNavigation();
    await userEvent.click(screen.getByRole("button", { name: "باز کردن منوی ناوبری" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    vi.stubGlobal("innerWidth", 820);
    fireEvent.resize(window);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "باز کردن سایدبار" })).toHaveAttribute("aria-expanded", "false");

    vi.stubGlobal("innerWidth", 390);
    fireEvent.resize(window);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

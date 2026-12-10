import type { MenuItems, PanelGroup, PanelLink } from "@/types/navigation";
import { ROUTES } from "@/constants/routes";
import { HiChartBar, HiOutlineInformationCircle, HiSparkles } from "react-icons/hi";
import {
  LuBookOpen, LuBookOpenText, LuCalendarDays, LuCircleHelp, LuClipboardCheck, LuLayoutDashboard,
  LuLibrary, LuRoute, LuSettings, LuSparkles, LuTarget, LuTrophy, LuWorkflow,
} from "react-icons/lu";
import { MdCastForEducation } from "react-icons/md";
import { RiHome4Fill } from "react-icons/ri";

export const menuItems: MenuItems = [
  { id: 1, link: "/", label: "خانه", icon: RiHome4Fill },
  { id: 2, link: "/courses", label: "دوره‌ها", icon: MdCastForEducation },
  { id: 5, link: "/ielts", label: "IELTS", icon: HiChartBar },
  { id: 3, link: "/features", label: "امکانات", icon: HiSparkles },
  {
    id: 4,
    link: "/about",
    label: "درباره ما",
    icon: HiOutlineInformationCircle,
  },
];

// Student panel

const studentPages = {
  dashboard: { id: "dashboard", link: ROUTES.studentDashboard, label: "مرور کلی", hint: "داشبورد و خلاصه پیشرفت", icon: LuLayoutDashboard, exact: true },
  myCourses: { id: "my-courses", link: "/student/courses", label: "دوره‌های من", hint: "دوره‌هایی که ثبت‌نام کرده‌ای", icon: LuBookOpen },
  allCourses: { id: "all-courses", link: ROUTES.studentCourses, label: "همه دوره‌ها", hint: "فهرست دوره‌ها و ثبت‌نام", icon: LuLibrary },
  lessons: { id: "lessons", link: "/student/lessons", label: "درس‌ها", hint: "محتوای آموزشی و وضعیت مطالعه", icon: LuBookOpenText },
  tests: { id: "tests", link: ROUTES.studentTests, label: "آزمون‌های تمرینی", hint: "آزمون زمان‌دار و نمره فوری", icon: LuTrophy },
  questions: { id: "questions", link: "/student/questions", label: "بانک سؤال", hint: "سؤال‌های تمرینی", icon: LuCircleHelp },
  skills: { id: "skills", link: "/student/skills", label: "مهارت‌ها", hint: "شنیدن، خواندن، نوشتن و گفتار", icon: LuTarget },
  homework: { id: "homework", link: ROUTES.studentHomework, label: "تکالیف", hint: "ارسال و پیگیری تکلیف‌ها", icon: LuClipboardCheck },
  placement: { id: "placement", link: ROUTES.placementTest, label: "تعیین سطح", hint: "آزمون کوتاه برای پیدا کردن سطح", icon: LuWorkflow },
  levels: { id: "levels", link: "/student/levels", label: "مسیر یادگیری", hint: "مسیر استاندارد A1 تا C2", icon: LuRoute },
  profile: { id: "profile", link: "/student/profile", label: "تنظیمات حساب", hint: "پروفایل، اطلاعات حساب و امنیت", icon: LuSettings },
  tutor: { id: "tutor", link: ROUTES.ai, label: "دستیار هوشمند زبان", hint: "گفتگو، تمرین زبان و سؤال دربارهٔ درس‌ها", icon: LuSparkles },
  deadlines: { id: "deadlines", link: `${ROUTES.studentDashboard}#dashboard-homework-title`, label: "مهلت تکالیف", hint: "تکالیف پیش رو و مهلت ارسال", icon: LuCalendarDays },
  ielts: { id: "ielts", link: "/ielts", label: "آمادگی آیلتس", hint: "معرفی دوره‌ها و تمرین‌های آیلتس", icon: LuTarget },
} satisfies Record<string, PanelLink>;

export const studentNavigation: PanelGroup[] = [
  {
    id: "courses",
    label: "یادگیری",
    links: [studentPages.dashboard, studentPages.myCourses, studentPages.levels, studentPages.allCourses, studentPages.lessons],
  },
  {
    id: "practice",
    label: "تمرین",
    links: [studentPages.questions, studentPages.skills],
  },
  {
    id: "assessments",
    label: "ارزیابی‌ها",
    links: [studentPages.homework, studentPages.tests, studentPages.placement, studentPages.ielts],
  },
  {
    id: "tools",
    label: "ابزارها",
    links: [studentPages.tutor, studentPages.deadlines, studentPages.profile],
  },
];

export const studentProfileLink = studentPages.profile;

export const studentDockLinks = [
  { ...studentPages.dashboard, activeLinks: [studentPages.dashboard] },
  { ...studentPages.myCourses, label: "دوره‌ها", activeLinks: [studentPages.myCourses, studentPages.allCourses, studentPages.lessons] },
  { ...studentPages.skills, label: "تمرین", activeLinks: [studentPages.skills, studentPages.questions, studentPages.tests] },
];

/** Suggested learning actions in the student dashboard. */
export const studentQuickLinks: PanelLink[] = [
  studentPages.skills,
  studentPages.tests,
  studentPages.homework,
  studentPages.questions,
];

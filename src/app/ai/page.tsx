import type { Metadata } from "next";
import TutorChat from "@/components/tutor/TutorChat";
import { tutorScopeFromQuery } from "@/lib/presentation/tutor";

export const metadata: Metadata = {
  title: "دستیار زبان",
  description: "گفتگو با دستیار زبان ExamificatioN برای تمرین انگلیسی و سؤال دربارهٔ درس‌ها.",
};

export default async function AiPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <TutorChat initialScope={tutorScopeFromQuery(await searchParams)} />;
}

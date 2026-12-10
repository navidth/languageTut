import StudentNavigation from "@/components/dashboard/navbar/StudentNavigation";

export default function StudentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <StudentNavigation>{children}</StudentNavigation>;
}

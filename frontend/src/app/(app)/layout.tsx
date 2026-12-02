import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout";
import { getDataSource } from "@/lib/api";
import { getServerSession } from "@/lib/auth/session";

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const projects = await getDataSource().projects.list();

  return (
    <AppShell
      projects={projects}
      user={{ name: session.name, email: session.email, role: session.role }}
    >
      {children}
    </AppShell>
  );
}

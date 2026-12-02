import { getLocale } from "next-intl/server";
import { LandingPage } from "@/features/landing";
import { getDataSource } from "@/lib/api";
import { getServerSession } from "@/lib/auth/session";
import { defaultLocale, isValidLocale } from "@/i18n/config";

export default async function HomePage() {
  const rawLocale = await getLocale();
  const locale = isValidLocale(rawLocale) ? rawLocale : defaultLocale;
  const [projects, session] = await Promise.all([
    getDataSource().projects.list(),
    getServerSession(),
  ]);

  return (
    <LandingPage
      projects={projects}
      locale={locale}
      isAuthenticated={Boolean(session)}
    />
  );
}

import { getDataSource } from "@/lib/api";
import { CalendarsAdminView } from "@/features/admin";

export default async function AdminCalendarsPage() {
  const calendars = await getDataSource().scheduling.listCalendars();
  return <CalendarsAdminView initialCalendars={calendars} />;
}

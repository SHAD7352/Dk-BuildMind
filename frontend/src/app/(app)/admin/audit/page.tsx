import { getDataSource } from "@/lib/api";
import { AuditLogView } from "@/features/admin";

export default async function AdminAuditPage() {
  const entries = await getDataSource().admin.listAuditLog();
  return <AuditLogView entries={entries} />;
}

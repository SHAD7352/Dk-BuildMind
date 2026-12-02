import { getDataSource } from "@/lib/api";
import { UsersAdminView } from "@/features/admin";

export default async function AdminUsersPage() {
  const users = await getDataSource().admin.listUsers();
  return <UsersAdminView initialUsers={users} />;
}

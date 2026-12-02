import { Table } from "@/components/ui/table";
import { parseUsersParams, SearchParams } from "@/lib/admin/users-params";

export async function UsersTable({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = parseUsersParams(await searchParams);
  return <Table></Table>;
}

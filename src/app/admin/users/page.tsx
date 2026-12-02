import { Search } from "@/components/search";
import { UsersTable, UsersTableSkeleton } from "@/components/users-table";
import type { SearchParams } from "@/lib/admin/users-params";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Users",
};

export default function UsersAdminPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <>
      <div className="mb-10 flex justify-end">
        <Search placeholder="Search users by name..." />
      </div>
      <Suspense fallback={<UsersTableSkeleton />}>
        <UsersTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

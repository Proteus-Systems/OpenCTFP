import type { Metadata } from "next";
import { Suspense } from "react";

import { UsersTable, UsersTableSkeleton } from "@/components/admin/users-table";
import { PageHeader } from "@/components/page-header";
import { Search } from "@/components/search";
import type { SearchParams } from "@/lib/admin/users-params";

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
      <PageHeader title="Users" description="View and manage users here" />
      <div className="mt-4 mb-10 flex justify-end">
        <Search placeholder="Search by name or email..." />
      </div>
      <Suspense fallback={<UsersTableSkeleton />}>
        <UsersTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

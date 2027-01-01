import type { Metadata } from "next";
import { Suspense } from "react";

import { UsersTable, UsersTableSkeleton } from "@/components/admin/users-table";
import { HelpLink } from "@/components/help-link";
import { PageHeader } from "@/components/page-header";
import { RefreshButton } from "@/components/refresh-button";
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
      <PageHeader description="View and manage users here" title="Users" />
      <div className="mt-4 mb-10 flex flex-wrap items-center justify-between gap-4">
        <HelpLink
          label="How to manage users"
          path="/accounts/managing-users/"
        />
        <div className="flex w-full items-center gap-2 sm:max-w-90">
          <Search placeholder="Search by name or email..." />
          <RefreshButton />
        </div>
      </div>
      <Suspense fallback={<UsersTableSkeleton />}>
        <UsersTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

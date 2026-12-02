import type { Metadata } from "next";
import { Suspense } from "react";

import { UsersTable } from "@/components/users-table";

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
    <Suspense>
      <UsersTable searchParams={searchParams} />
    </Suspense>
  );
}

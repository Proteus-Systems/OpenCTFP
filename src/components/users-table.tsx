import "server-only";

import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import * as Pagination from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import * as Table from "@/components/ui/table";
import {
  PAGE_SIZE,
  parseUsersParams,
  type SearchParams,
} from "@/lib/admin/users-params";
import { auth } from "@/lib/auth";
import { UsersRound } from "lucide-react";
import { headers } from "next/headers";

export async function UsersTable({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { q, page } = parseUsersParams(await searchParams);

  const users = await auth.api.listUsers({
    headers: await headers(),
    query: {
      searchValue: q,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    },
  });
  const totalPages = Math.ceil(users.total / PAGE_SIZE);
  if (users.users.length > 0) {
    return (
      <>
        <Table.Table>
          <Table.TableHeader>
            <Table.TableRow>
              <Table.TableHead>Name</Table.TableHead>
              <Table.TableHead>Email</Table.TableHead>
              <Table.TableHead>Role</Table.TableHead>
              <Table.TableHead>Account created</Table.TableHead>
              <Table.TableHead>Actions</Table.TableHead>
            </Table.TableRow>
          </Table.TableHeader>

          <Table.TableBody>
            {users.users.map((user) => (
              <Table.TableRow key={user.id}>
                <Table.TableCell>{user.name}</Table.TableCell>
                <Table.TableCell>{user.email}</Table.TableCell>
                <Table.TableCell>
                  <Badge
                    variant={user.role === "owner" ? "default" : "secondary"}
                  >
                    {user.role ?? "player"}
                  </Badge>
                </Table.TableCell>
                <Table.TableCell>
                  {new Date(user.createdAt).toLocaleString("en-GB")}
                </Table.TableCell>
                <Table.TableCell></Table.TableCell>
              </Table.TableRow>
            ))}
          </Table.TableBody>
        </Table.Table>
        <Pagination.Pagination>
          <Pagination.PaginationContent>
            <Pagination.PaginationItem>
              <Pagination.PaginationPrevious
                href={`?${new URLSearchParams({
                  ...(q && { q }),
                  page: String(Math.max(1, page - 1)),
                })}`}
                aria-disabled={page <= 1}
                className={page <= 1 ? "pointer-events-none opacity-50" : ""}
              />
            </Pagination.PaginationItem>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNumber) => (
                <Pagination.PaginationItem key={pageNumber}>
                  <Pagination.PaginationLink
                    href={`?${new URLSearchParams({
                      ...(q && { q }),
                      page: String(pageNumber),
                    })}`}
                    isActive={pageNumber === page}
                  >
                    {pageNumber}
                  </Pagination.PaginationLink>
                </Pagination.PaginationItem>
              ),
            )}

            <Pagination.PaginationItem>
              <Pagination.PaginationNext
                href={`?${new URLSearchParams({
                  ...(q && { q }),
                  page: String(Math.min(totalPages, page + 1)),
                })}`}
                aria-disabled={page >= totalPages}
                className={
                  page >= totalPages ? "pointer-events-none opacity-50" : ""
                }
              />
            </Pagination.PaginationItem>
          </Pagination.PaginationContent>
        </Pagination.Pagination>
      </>
    );
  }
  return (
    <EmptyState
      icon={UsersRound}
      title="No users found"
      description="Try searching for something else"
    />
  );
}

export function UsersTableSkeleton() {
  return (
    <Table.Table>
      <Table.TableHeader>
        <Table.TableRow>
          <Table.TableHead>Name</Table.TableHead>
          <Table.TableHead>Email</Table.TableHead>
          <Table.TableHead>Role</Table.TableHead>
          <Table.TableHead>Account created</Table.TableHead>
          <Table.TableHead>Actions</Table.TableHead>
        </Table.TableRow>
      </Table.TableHeader>

      <Table.TableBody>
        {Array.from({ length: 10 }).map((_, i) => (
          <Table.TableRow key={i}>
            <Table.TableCell>
              <Skeleton className="h-4 w-32" />
            </Table.TableCell>
            <Table.TableCell>
              <Skeleton className="h-4 w-48" />
            </Table.TableCell>
            <Table.TableCell>
              <Skeleton className="h-5 w-16 rounded-full" />
            </Table.TableCell>
            <Table.TableCell>
              <Skeleton className="h-4 w-36" />
            </Table.TableCell>
            <Table.TableCell>
              <Skeleton className="h-8 w-8" />
            </Table.TableCell>
          </Table.TableRow>
        ))}
      </Table.TableBody>
    </Table.Table>
  );
}

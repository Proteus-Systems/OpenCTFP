import "server-only";

import { Check, UsersRound } from "lucide-react";
import { redirect } from "next/navigation";

import { UserActions } from "@/components/admin/user-actions";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import * as Pagination from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import * as Table from "@/components/ui/table";
import { listUsers } from "@/lib/admin/list-users";
import {
  PAGE_SIZE,
  parseUsersParams,
  type SearchParams,
} from "@/lib/admin/users-params";
import { isRole } from "@/lib/roles";
import { getSession } from "@/lib/session";

function getPaginationPages(currentPage: number, totalPages: number) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];

  if (currentPage > 3) {
    pages.push(-1);
  }

  for (
    let i = Math.max(2, currentPage - 1);
    i <= Math.min(totalPages - 1, currentPage + 1);
    i++
  ) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push(-1);
  }

  pages.push(totalPages);

  return pages;
}

export async function UsersTable({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { q, page } = parseUsersParams(await searchParams);

  const session = await getSession();

  const { users, total } = await listUsers({ q, page });

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const paginationPages = getPaginationPages(page, totalPages);

  if (page > totalPages && page > 1) {
    const params = new URLSearchParams();
    if (q) {
      params.set("q", q);
    }
    params.set("page", (totalPages >= 1 ? totalPages : 1).toString());
    redirect(`/admin/users?${params}`);
  }

  if (users.length > 0) {
    return (
      <>
        <Table.Table>
          <Table.TableHeader>
            <Table.TableRow>
              <Table.TableHead>Name</Table.TableHead>
              <Table.TableHead>Email</Table.TableHead>
              <Table.TableHead>Role</Table.TableHead>
              <Table.TableHead>Account created</Table.TableHead>
              <Table.TableHead>Banned</Table.TableHead>
              <Table.TableHead>Actions</Table.TableHead>
            </Table.TableRow>
          </Table.TableHeader>

          <Table.TableBody>
            {users.map((user) => {
              const isAnonymous = user.isAnonymous === true;
              const isSelf = user.id === session?.user.id;

              return (
                <Table.TableRow key={user.id}>
                  <Table.TableCell>{user.name}</Table.TableCell>
                  <Table.TableCell>
                    {isAnonymous ? (
                      <Badge
                        className="font-mono uppercase"
                        variant="secondary"
                      >
                        Guest account
                      </Badge>
                    ) : (
                      user.email
                    )}
                  </Table.TableCell>
                  <Table.TableCell>
                    <Badge
                      variant={user.role === "owner" ? "default" : "secondary"}
                    >
                      {user.role ?? "player"}
                    </Badge>
                  </Table.TableCell>
                  <Table.TableCell>
                    {user.createdAt.toLocaleString("en-GB")}
                  </Table.TableCell>
                  <Table.TableCell>{user.banned && <Check />}</Table.TableCell>
                  <Table.TableCell>
                    <UserActions
                      banned={user.banned}
                      canBan={!isSelf}
                      canChangeRole={!isAnonymous}
                      canDelete={!isSelf}
                      canResetPassword={
                        user.role !== "owner" &&
                        !user.banned &&
                        user.accounts.length > 0 &&
                        !isSelf
                      }
                      canResetRecoveryCode={isAnonymous && !user.banned}
                      eventCount={user._count.events}
                      isSelf={isSelf}
                      name={user.name}
                      role={isRole(user.role) ? user.role : "player"}
                      userId={user.id}
                    />
                  </Table.TableCell>
                </Table.TableRow>
              );
            })}
          </Table.TableBody>
        </Table.Table>
        <Pagination.Pagination>
          <Pagination.PaginationContent>
            <Pagination.PaginationItem>
              <Pagination.PaginationPrevious
                aria-disabled={page <= 1}
                className={page <= 1 ? "pointer-events-none opacity-50" : ""}
                href={`?${new URLSearchParams({
                  ...(q && { q }),
                  page: String(Math.max(1, page - 1)),
                })}`}
              />
            </Pagination.PaginationItem>

            {paginationPages.map((pageNumber, index) => (
              <Pagination.PaginationItem key={`${pageNumber}-${index}`}>
                {pageNumber === -1 ? (
                  <Pagination.PaginationEllipsis />
                ) : (
                  <Pagination.PaginationLink
                    href={`?${new URLSearchParams({
                      ...(q && { q }),
                      page: String(pageNumber),
                    })}`}
                    isActive={pageNumber === page}
                  >
                    {pageNumber}
                  </Pagination.PaginationLink>
                )}
              </Pagination.PaginationItem>
            ))}

            <Pagination.PaginationItem>
              <Pagination.PaginationNext
                aria-disabled={page >= totalPages}
                className={
                  page >= totalPages ? "pointer-events-none opacity-50" : ""
                }
                href={`?${new URLSearchParams({
                  ...(q && { q }),
                  page: String(Math.min(totalPages, page + 1)),
                })}`}
              />
            </Pagination.PaginationItem>
          </Pagination.PaginationContent>
        </Pagination.Pagination>
      </>
    );
  }
  return (
    <EmptyState
      description="Try searching for something else"
      icon={UsersRound}
      title="No users found"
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
          <Table.TableHead>Banned</Table.TableHead>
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
              <Skeleton className="size-8" />
            </Table.TableCell>
            <Table.TableCell>
              <Skeleton className="size-8" />
            </Table.TableCell>
          </Table.TableRow>
        ))}
      </Table.TableBody>
    </Table.Table>
  );
}

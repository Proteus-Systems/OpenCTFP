import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { PAGE_SIZE } from "@/lib/admin/users-params";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";

export async function listUsers({ q, page }: { q: string; page: number }) {
  await requireRole("owner");

  const where: Prisma.UserWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          {
            email: { contains: q, mode: "insensitive" },
            OR: [{ isAnonymous: false }, { isAnonymous: null }],
          },
        ],
      }
    : {};

  const [users, total] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        banned: true,
        createdAt: true,
        isAnonymous: true,
        accounts: {
          where: {
            providerId: "credential",
          },
          select: {
            id: true,
          },
        },
        _count: {
          select: {
            events: true,
          },
        },
      },
    }),
    db.user.count({
      where,
    }),
  ]);

  return { users, total };
}

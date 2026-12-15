import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import {
  generateRecoveryCode,
  hashRecoveryCode,
  normaliseRecoveryCode,
} from "@/lib/codes/recovery-code";

export async function createRecoveryCode(
  tx: Prisma.TransactionClient,
  userId: string,
): Promise<string> {
  const code = generateRecoveryCode();
  const normalised = normaliseRecoveryCode(code);

  if (!normalised) {
    throw new Error("Generated recovery code is invalid");
  }

  const hash = hashRecoveryCode(normalised);

  await tx.recoveryCode.upsert({
    where: {
      userId,
    },
    update: {
      codeHash: hash,
      createdAt: new Date(),
    },
    create: {
      userId,
      codeHash: hash,
    },
  });

  return code;
}

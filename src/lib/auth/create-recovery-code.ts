import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import {
  generateRecoveryCode,
  hashRecoveryCode,
  normaliseRecoveryCode,
} from "@/lib/codes/recovery-code";
import { config } from "@/lib/config";

export async function createRecoveryCode(
  tx: Prisma.TransactionClient,
  userId: string,
): Promise<string> {
  const code = generateRecoveryCode();
  const normalised = normaliseRecoveryCode(code);

  if (!normalised) {
    throw new Error("Generated recovery code is invalid");
  }

  const hash = hashRecoveryCode(normalised, config.AUTH_SECRET);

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

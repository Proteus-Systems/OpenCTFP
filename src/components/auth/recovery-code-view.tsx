"use client";

import {
  RecoveryCodeActions,
  RecoveryCodeBox,
} from "@/components/auth/recovery-code-display";
import { HelpLink } from "@/components/help-link";
import { PageHeader } from "@/components/page-header";
import * as Card from "@/components/ui/card";

export function RecoveryCodeView({
  recoveryCode,
  name,
  onDone,
}: {
  recoveryCode: string;
  name: string;
  onDone: () => void;
}) {
  return (
    <Card.Card>
      <Card.CardHeader>
        <Card.CardTitle>
          <PageHeader
            title="Your account recovery code"
            description="This code will allow you to recover your progress on another device or after clearing your browser data; it will not be shown again"
          />
        </Card.CardTitle>
      </Card.CardHeader>
      <Card.CardContent className="flex flex-col items-center gap-4">
        <RecoveryCodeBox recoveryCode={recoveryCode} />
        <HelpLink
          label="How recovery codes work"
          path="/accounts/recovery-codes/"
        />
      </Card.CardContent>
      <Card.CardFooter>
        <RecoveryCodeActions
          recoveryCode={recoveryCode}
          name={name}
          onDone={onDone}
        />
      </Card.CardFooter>
    </Card.Card>
  );
}

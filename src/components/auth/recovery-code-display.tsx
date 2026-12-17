"use client";

import { TimedConfirmButton } from "@/components/timed-confirm-button";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Download } from "lucide-react";

export function RecoveryCodeDisplay({
  recoveryCode,
  name,
  onDone,
}: {
  recoveryCode: string;
  name: string;
  onDone: () => void;
}) {
  function handleDownload() {
    const content =
      "Site: " +
      window.location.origin +
      "\nName: " +
      name +
      "\nRecovery code: " +
      recoveryCode;
    const file = new Blob([content], { type: "text/plain" });

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");
    link.href = url;
    link.download = "recovery-code.txt";
    link.click();

    URL.revokeObjectURL(url);
  }
  return (
    <>
      <Card.CardContent>
        <div className="flex justify-center">
          <span className="w-fit rounded-md bg-muted px-1.5 py-0.5 text-center font-mono text-xl break-all select-all">
            {recoveryCode}
          </span>
        </div>
      </Card.CardContent>
      <Card.CardFooter className="flex-col gap-3">
        <Button
          variant="outline"
          onClick={handleDownload}
          className="w-full cursor-pointer"
        >
          <Download />
          Download .txt file
        </Button>
        <TimedConfirmButton
          label="I've written it down"
          onConfirm={onDone}
          className="w-full"
        />
      </Card.CardFooter>
    </>
  );
}

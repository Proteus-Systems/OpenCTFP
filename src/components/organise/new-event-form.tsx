"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { createEventAction } from "@/app/organise/new/actions";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import * as Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function NewEventForm() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const [name, setName] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setError("");

    setPending(true);

    try {
      const result = await createEventAction({ name });

      if (result.success) {
        toast.success("Event created");
        router.push(`/organise/${result.eventId}`);
        router.refresh();
        return;
      } else {
        setError(result.message);
      }
    } catch {
      setError("An unexpected error occurred, please try again later");
    }
    setPending(false);
  }

  return (
    <Card.Card>
      <form
        className="flex flex-col gap-6"
        method="post"
        onSubmit={handleSubmit}
      >
        <Card.CardHeader>
          <Card.CardTitle>
            <PageHeader
              description="Give it a name to start with. You can change everything later"
              title="Create a new event"
            />
          </Card.CardTitle>
        </Card.CardHeader>
        <Card.CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Event name</Label>
            <Input
              autoComplete="off"
              id="name"
              maxLength={100}
              name="name"
              required
              type="text"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </Card.CardContent>
        <Card.CardFooter className="flex flex-col items-center justify-center gap-3 text-center">
          {error && (
            <p className="text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button
            className="w-full cursor-pointer"
            disabled={pending}
            type="submit"
          >
            {pending ? "Creating..." : "Create event"}
          </Button>
        </Card.CardFooter>
      </form>
    </Card.Card>
  );
}

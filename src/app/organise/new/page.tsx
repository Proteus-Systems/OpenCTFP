import type { Metadata } from "next";

import { NewEventForm } from "@/components/organise/new-event-form";

export const metadata: Metadata = {
  title: "New event",
};

export default function NewEventPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-sm">
        <NewEventForm />
      </div>
    </div>
  );
}

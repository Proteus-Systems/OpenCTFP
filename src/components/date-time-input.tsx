"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toDateTimeInput } from "@/lib/utils";

const DEFAULT_TIME = "12:00";

export function DateTimeInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const [date = "", time = ""] = value.split("T");
  const selected = date ? new Date(`${date}T00:00`) : undefined;

  function handleSelect(day: Date) {
    const [newDate] = toDateTimeInput(day).split("T");
    onChange(`${newDate}T${time || DEFAULT_TIME}`);
    setOpen(false);
  }

  return (
    <div className="flex gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            className="flex-1 cursor-pointer justify-start font-normal"
            id={id}
            type="button"
            variant="outline"
          >
            <CalendarDays />
            {selected
              ? selected.toLocaleDateString("en-GB", { dateStyle: "medium" })
              : "Pick a date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            defaultMonth={selected}
            mode="single"
            required
            selected={selected}
            weekStartsOn={1}
            onSelect={handleSelect}
          />
        </PopoverContent>
      </Popover>
      <Input
        aria-label={`${label} time`}
        className="w-28"
        required
        type="time"
        value={time}
        onChange={(e) => onChange(`${date}T${e.target.value}`)}
      />
    </div>
  );
}

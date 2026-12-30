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
            type="button"
            id={id}
            variant="outline"
            className="flex-1 cursor-pointer justify-start font-normal"
          >
            <CalendarDays />
            {selected
              ? selected.toLocaleDateString("en-GB", { dateStyle: "medium" })
              : "Pick a date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            required
            selected={selected}
            defaultMonth={selected}
            onSelect={handleSelect}
            weekStartsOn={1}
          />
        </PopoverContent>
      </Popover>
      <Input
        type="time"
        aria-label={`${label} time`}
        value={time}
        onChange={(e) => onChange(`${date}T${e.target.value}`)}
        className="w-28"
        required
      />
    </div>
  );
}

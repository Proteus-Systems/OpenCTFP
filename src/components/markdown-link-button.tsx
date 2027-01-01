"use client";

import type { Editor } from "@tiptap/react";
import { cn } from "cn";
import { Link } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as Popover from "@/components/ui/popover";
import { normaliseLink } from "@/lib/markdown/normalise-link";

export function MarkdownLinkButton({
  editor,
  active,
  disabled,
}: {
  editor: Editor;
  active: boolean;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);

  const [error, setError] = useState("");
  const [url, setUrl] = useState("");

  function handleOpenChange(next: boolean) {
    if (next) {
      setUrl(editor.getAttributes("link").href ?? "");
      setError("");
    }

    setOpen(next);
  }

  function save() {
    const href = normaliseLink(url);

    if (!href) {
      setError("Enter a valid link");
      return;
    }

    const chain = editor.chain().focus();

    if (editor.state.selection.empty && !active) {
      chain
        .insertContent({
          type: "text",
          text: href,
          marks: [{ type: "link", attrs: { href } }],
        })
        .unsetMark("link")
        .run();
    } else {
      chain.extendMarkRange("link").setLink({ href }).run();
    }

    setOpen(false);
  }

  function remove() {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setOpen(false);
  }

  return (
    <Popover.Popover open={open} onOpenChange={handleOpenChange}>
      <Popover.PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          title="Link"
          disabled={disabled}
          aria-label="Link"
          aria-pressed={active}
          className={cn("cursor-pointer", active && "bg-muted")}
        >
          <Link className="size-4" />
        </Button>
      </Popover.PopoverTrigger>
      <Popover.PopoverContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          editor.commands.focus();
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="link-url">Link address</Label>
          <Input
            type="text"
            id="link-url"
            value={url}
            placeholder="example.com"
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                save();
              }
            }}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            {active && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="cursor-pointer"
                onClick={remove}
              >
                Remove
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              className="cursor-pointer"
              onClick={save}
            >
              Save
            </Button>
          </div>
        </div>
      </Popover.PopoverContent>
    </Popover.Popover>
  );
}

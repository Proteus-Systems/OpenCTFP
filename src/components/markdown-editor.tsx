"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { cn } from "cn";
import { Eye, FileCode } from "lucide-react";
import { useState } from "react";

import { markdownStyles } from "@/components/markdown";
import { MarkdownToolbar } from "@/components/markdown-toolbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { editorExtensions } from "@/lib/markdown/editor-extensions";

export function MarkdownEditor({
  value,
  onChange,
  labelId,
}: {
  value: string;
  onChange: (value: string) => void;
  labelId: string;
}) {
  const editor = useEditor({
    extensions: editorExtensions,
    content: value,
    contentType: "markdown",
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getMarkdown()),
    editorProps: {
      attributes: {
        class: `${markdownStyles} min-h-40 px-3 py-2 outline-none`,
        "aria-labelledby": labelId,
      },
    },
  });

  const [view, setView] = useState<"visual" | "code">("visual");

  return (
    <div className="rounded-lg border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
      <div className="flex items-start justify-between gap-2 border-b p-1">
        {view === "visual" ? (
          editor && <MarkdownToolbar editor={editor} />
        ) : (
          <p className="px-2 py-1 text-sm text-muted-foreground">Markdown</p>
        )}
        <div
          role="group"
          aria-label="Editor view"
          className="ml-auto flex shrink-0 rounded-lg bg-muted p-0.5"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Visual editor"
            aria-label="Visual editor"
            aria-pressed={view === "visual"}
            onClick={() => {
              if (editor && value !== editor.getMarkdown()) {
                editor.commands.setContent(value, {
                  contentType: "markdown",
                  emitUpdate: false,
                });
              }
              setView("visual");
            }}
            className={cn(
              "h-7 cursor-pointer",
              view === "visual" &&
                "bg-background shadow-sm hover:bg-background",
            )}
          >
            <Eye />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Markdown code"
            aria-label="Markdown code"
            aria-pressed={view === "code"}
            onClick={() => setView("code")}
            className={cn(
              "h-7 cursor-pointer",
              view === "code" && "bg-background shadow-sm hover:bg-background",
            )}
          >
            <FileCode />
          </Button>
        </div>
      </div>
      <EditorContent
        editor={editor}
        className={cn(view === "code" && "hidden")}
      />
      {view === "code" && (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-labelledby={labelId}
          className="min-h-40 rounded-none border-0 font-mono focus-visible:ring-0 dark:bg-transparent"
        />
      )}
    </div>
  );
}

"use client";

import { EditorContent, useEditor } from "@tiptap/react";

import { markdownStyles } from "@/components/markdown";
import { MarkdownToolbar } from "@/components/markdown-toolbar";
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
  return (
    <div className="rounded-lg border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
      {editor && <MarkdownToolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}

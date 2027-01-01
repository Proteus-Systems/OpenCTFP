"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { cn } from "cn";
import {
  Bold,
  ChevronDown,
  Code,
  Italic,
  List,
  ListOrdered,
  Redo2,
  SquareCode,
  TextQuote,
  Undo2,
  type LucideIcon,
} from "lucide-react";

import { MarkdownLinkButton } from "@/components/markdown-link-button";
import { Button } from "@/components/ui/button";
import * as Dropdown from "@/components/ui/dropdown-menu";

export function MarkdownToolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      link: editor.isActive("link"),
      bulletList: editor.isActive("bulletList"),
      orderedList: editor.isActive("orderedList"),
      blockquote: editor.isActive("blockquote"),
      code: editor.isActive("code"),
      codeBlock: editor.isActive("codeBlock"),
      heading:
        editor.isActive("heading", { level: 1 }) ||
        editor.isActive("heading", { level: 2 }),
      subheading:
        editor.isActive("heading") &&
        !editor.isActive("heading", { level: 1 }) &&
        !editor.isActive("heading", { level: 2 }),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });

  return (
    <div className="flex flex-wrap items-center gap-1 border-b p-1">
      <Dropdown.DropdownMenu>
        <Dropdown.DropdownMenuTrigger asChild>
          <Button variant="ghost" className="cursor-pointer">
            {state.heading
              ? "Heading"
              : state.subheading
                ? "Subheading"
                : "Normal text"}
            <ChevronDown />
          </Button>
        </Dropdown.DropdownMenuTrigger>
        <Dropdown.DropdownMenuContent
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            editor.commands.focus();
          }}
        >
          <Dropdown.DropdownMenuItem
            onSelect={() => editor.chain().focus().setParagraph().run()}
            className="cursor-pointer"
          >
            Normal text
          </Dropdown.DropdownMenuItem>
          <Dropdown.DropdownMenuItem
            onSelect={() =>
              editor.chain().focus().setHeading({ level: 3 }).run()
            }
            className="cursor-pointer font-semibold"
          >
            Subheading
          </Dropdown.DropdownMenuItem>
          <Dropdown.DropdownMenuItem
            onSelect={() =>
              editor.chain().focus().setHeading({ level: 2 }).run()
            }
            className="cursor-pointer text-lg font-semibold"
          >
            Heading
          </Dropdown.DropdownMenuItem>
        </Dropdown.DropdownMenuContent>
      </Dropdown.DropdownMenu>
      <ToolbarButton
        label="Bold"
        Icon={Bold}
        active={state.bold}
        onClick={() => editor.chain().focus().toggleBold().run()}
      />
      <ToolbarButton
        label="Italic"
        Icon={Italic}
        active={state.italic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      />
      <MarkdownLinkButton
        editor={editor}
        active={state.link}
        disabled={state.code || state.codeBlock}
      />
      <ToolbarButton
        label="Bullet list"
        Icon={List}
        active={state.bulletList}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      />
      <ToolbarButton
        label="Numbered list"
        Icon={ListOrdered}
        active={state.orderedList}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      />
      <ToolbarButton
        label="Quote"
        Icon={TextQuote}
        active={state.blockquote}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      />
      <ToolbarButton
        label="Inline code"
        Icon={Code}
        active={state.code}
        onClick={() => editor.chain().focus().toggleCode().run()}
      />
      <ToolbarButton
        label="Code block"
        Icon={SquareCode}
        active={state.codeBlock}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      />
      <ToolbarButton
        label="Undo"
        Icon={Undo2}
        disabled={!state.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      />
      <ToolbarButton
        label="Redo"
        Icon={Redo2}
        disabled={!state.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      />
    </div>
  );
}

function ToolbarButton({
  label,
  Icon,
  active,
  disabled,
  onClick,
}: {
  label: string;
  Icon: LucideIcon;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      title={label}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn("cursor-pointer", active && "bg-muted")}
    >
      <Icon className="size-4" />
    </Button>
  );
}

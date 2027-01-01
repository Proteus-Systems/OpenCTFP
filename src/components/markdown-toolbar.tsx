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
    <div className="flex flex-wrap items-center gap-1">
      <Dropdown.DropdownMenu>
        <Dropdown.DropdownMenuTrigger asChild>
          <Button className="cursor-pointer" variant="ghost">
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
            className="cursor-pointer"
            onSelect={() => editor.chain().focus().setParagraph().run()}
          >
            Normal text
          </Dropdown.DropdownMenuItem>
          <Dropdown.DropdownMenuItem
            className="cursor-pointer font-semibold"
            onSelect={() =>
              editor.chain().focus().setHeading({ level: 3 }).run()
            }
          >
            Subheading
          </Dropdown.DropdownMenuItem>
          <Dropdown.DropdownMenuItem
            className="cursor-pointer text-lg font-semibold"
            onSelect={() =>
              editor.chain().focus().setHeading({ level: 2 }).run()
            }
          >
            Heading
          </Dropdown.DropdownMenuItem>
        </Dropdown.DropdownMenuContent>
      </Dropdown.DropdownMenu>
      <ToolbarButton
        active={state.bold}
        Icon={Bold}
        label="Bold"
        onClick={() => editor.chain().focus().toggleBold().run()}
      />
      <ToolbarButton
        active={state.italic}
        Icon={Italic}
        label="Italic"
        onClick={() => editor.chain().focus().toggleItalic().run()}
      />
      <MarkdownLinkButton
        active={state.link}
        disabled={state.code || state.codeBlock}
        editor={editor}
      />
      <ToolbarButton
        active={state.bulletList}
        Icon={List}
        label="Bullet list"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      />
      <ToolbarButton
        active={state.orderedList}
        Icon={ListOrdered}
        label="Numbered list"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      />
      <ToolbarButton
        active={state.blockquote}
        Icon={TextQuote}
        label="Quote"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      />
      <ToolbarButton
        active={state.code}
        Icon={Code}
        label="Inline code"
        onClick={() => editor.chain().focus().toggleCode().run()}
      />
      <ToolbarButton
        active={state.codeBlock}
        Icon={SquareCode}
        label="Code block"
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      />
      <ToolbarButton
        disabled={!state.canUndo}
        Icon={Undo2}
        label="Undo"
        onClick={() => editor.chain().focus().undo().run()}
      />
      <ToolbarButton
        disabled={!state.canRedo}
        Icon={Redo2}
        label="Redo"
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
      aria-label={label}
      aria-pressed={active}
      className={cn("cursor-pointer", active && "bg-muted")}
      disabled={disabled}
      size="icon-sm"
      title={label}
      type="button"
      variant="ghost"
      onClick={onClick}
    >
      <Icon className="size-4" />
    </Button>
  );
}

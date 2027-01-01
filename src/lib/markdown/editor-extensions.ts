import { Bold } from "@tiptap/extension-bold";
import { Code } from "@tiptap/extension-code";
import { Italic } from "@tiptap/extension-italic";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";

export const editorExtensions = [
  StarterKit.configure({
    bold: false,
    italic: false,
    code: false,
    underline: false,
    strike: false,
    link: { openOnClick: false },
  }),
  Bold.extend({ keepOnSplit: false }),
  Italic.extend({ keepOnSplit: false }),
  Code.extend({ keepOnSplit: false }),
  Markdown.configure({
    markedOptions: { gfm: false },
  }),
];

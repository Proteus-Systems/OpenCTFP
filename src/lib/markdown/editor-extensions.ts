import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";

export const editorExtensions = [
  StarterKit.configure({
    underline: false,
    strike: false,
    link: { openOnClick: false },
  }),
  Markdown.configure({
    markedOptions: { gfm: false },
  }),
];

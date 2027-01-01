import { Editor } from "@tiptap/react";
import { describe, expect, test } from "vitest";

import { editorExtensions } from "@/lib/markdown/editor-extensions";

function roundTrip(markdown: string) {
  const editor = new Editor({
    element: null,
    extensions: editorExtensions,
    content: markdown,
    contentType: "markdown",
  });

  return editor.getMarkdown();
}

describe("Test editorExtensions", () => {
  test.each([
    ["headings", "# One\n\n## Two\n\n### Three\n\n#### Four"],
    ["bold and italic", "**bold** and *italic* and ***both***"],
    ["inline code", "`<script>`"],
    ["links", "[docs](https://docs.openctfp.uk)"],
    ["bullet lists", "- one\n- two\n  - nested"],
    ["numbered lists", "1. one\n2. two"],
    ["quotes", "> quote"],
    ["code blocks", "```js\nconst a = 1;\n```"],
    ["line breaks", "one  \ntwo"],
    ["dividers", "above\n\n---\n\nbelow"],
  ])("keeps %s the same", (_name, markdown) => {
    expect(roundTrip(markdown)).toBe(markdown);
  });

  test("keeps tables as text", () => {
    const table = "| a | b |\n|---|---|\n| 1 | 2 |";

    expect(roundTrip(table)).toBe(table);
  });

  test("keeps HTML as text", () => {
    expect(roundTrip("a <script>alert(1)</script> b")).toBe(
      "a &lt;script&gt;alert(1)&lt;/script&gt; b",
    );
  });

  test.each(["flag{some_text_here}", "~~struck~~", "5 < 6 & 7", "2 \\* 3"])(
    "doesn't keep changing %j after the first time",
    (markdown) => {
      const once = roundTrip(markdown);

      expect(roundTrip(once)).toBe(once);
    },
  );
});

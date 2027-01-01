import { cn } from "cn";
import ReactMarkdown, { type Components } from "react-markdown";

export const markdownStyles = cn(
  "prose dark:prose-invert max-w-none wrap-break-word",
  "prose-code:before:content-none prose-code:after:content-none",
  "prose-headings:mt-5 prose-headings:mb-2 prose-p:my-2",
  "prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 prose-pre:my-3",
  "[&_li>p]:my-0 [&>:first-child]:mt-0 [&>:last-child]:mb-0",
  "[&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:bg-muted",
  "[&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5",
);

export function Markdown({ children }: { children: string }) {
  const components: Components = {
    h1: "h2",
    a: ({ href, children }) => (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
    img: ({ alt }) => alt,
  };
  return (
    <div className={markdownStyles}>
      <ReactMarkdown components={components}>{children}</ReactMarkdown>
    </div>
  );
}

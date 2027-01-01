import ReactMarkdown, { type Components } from "react-markdown";

export const markdownStyles =
  "prose dark:prose-invert max-w-none wrap-break-word prose-code:before:content-none prose-code:after:content-none";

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

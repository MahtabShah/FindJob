import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy } from "lucide-react";

const CodeBlock = ({ language, value }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#0d0d0d] text-[#ececec]">
      <div className="flex items-center justify-between px-4 py-2 bg-[#2a2a2a] text-xs text-[#b4b4b4]">
        <span className="font-mono lowercase">{language || "text"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Copy code">
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13.5px] leading-relaxed font-mono">
        <code>{value}</code>
      </pre>
    </div>
  );
};

export const MarkdownRenderer = ({ content }) => {
  return (
    <div className="text-[15.5px] leading-[1.7] text-[#0d0d0d] dark:text-[#ececec] break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-2xl font-semibold tracking-tight mt-6 mb-3 first:mt-0 text-[#0d0d0d] dark:text-white">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl font-semibold tracking-tight mt-5 mb-2.5 first:mt-0 text-[#0d0d0d] dark:text-white">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-semibold mt-4 mb-2 first:mt-0 text-[#0d0d0d] dark:text-white">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="mb-3.5 last:mb-0">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc pl-6 mb-3.5 space-y-1.5 last:mb-0">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-6 mb-3.5 space-y-1.5 last:mb-0">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-[1.65]">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-3.5 px-4 py-2.5 rounded-xl bg-[#f4f4f4] dark:bg-[#2a2a2a] text-[#424242] dark:text-[#d4d4d4] border border-black/5 dark:border-white/5">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 text-[#0d0d0d] dark:text-white hover:opacity-75 transition-opacity">
              {children}
            </a>
          ),
          hr: () => (
            <hr className="my-5 border-black/10 dark:border-white/10" />
          ),
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-black/10 dark:border-white/10">
              <table className="w-full text-left border-collapse text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#f4f4f4] dark:bg-[#2a2a2a] border-b border-black/10 dark:border-white/10">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-3.5 py-2.5 font-semibold text-[#0d0d0d] dark:text-white">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3.5 py-2.5 border-t border-black/8 dark:border-white/8 tabular-nums">
              {children}
            </td>
          ),
          code: ({ className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || "");
            const textContent = String(children).replace(/\n$/, "");
            const isBlock = Boolean(match) || textContent.includes("\n");

            if (isBlock) {
              return (
                <CodeBlock
                  language={match?.[1] ?? "text"}
                  value={textContent}
                />
              );
            }

            return (
              <code
                className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#ececec] dark:bg-[#2f2f2f] text-[13.5px] font-mono text-[#0d0d0d] dark:text-[#f4f4f4]"
                {...props}>
                {children}
              </code>
            );
          },
        }}>
        {content}
      </ReactMarkdown>
    </div>
  );
};

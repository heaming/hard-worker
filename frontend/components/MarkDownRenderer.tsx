"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

export function MarkdownRenderer({
                                     content,
                                     onAgreementClick,
                                 }: {
    content: string;
    onAgreementClick?: () => void;
}) {
    if (!content) return null;

    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeSanitize]}
            components={{
                h1: ({ children }) => (
                    <h1 className="text-2xl font-bold mb-4">{children}</h1>
                ),
                h2: ({ children }) => (
                    <h2 className="text-xl font-bold mt-6 mb-3">{children}</h2>
                ),
                h3: ({ children }) => (
                    <h3 className="text-lg font-semibold mt-4 mb-2">{children}</h3>
                ),
                p: ({ children }) => (
                    <p className="text-gray-700 leading-relaxed mt-2">{children}</p>
                ),
                ul: ({ children }) => (
                    <ul className="list-disc list-inside space-y-1 text-gray-700 my-2">
                        {children}
                    </ul>
                ),
                li: ({ children }) => <li>{children}</li>,
                strong: ({ children }) => (
                    <strong className="font-semibold">{children}</strong>
                ),
                blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-4">
                        {children}
                    </blockquote>
                ),
                a: ({ href, children }) => {
                    if (href === "#hw-agreement") {
                        return (
                            <button
                                type="button"
                                onClick={onAgreementClick}
                                className="text-blue-600 hover:text-blue-800 underline font-semibold"
                            >
                                {children}
                            </button>
                        );
                    }

                    return (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 underline"
                        >
                            {children}
                        </a>
                    );
                },
            }}
        >
            {content}
        </ReactMarkdown>
    );
}

"use client";

import * as React from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface CodeBlockProps {
    children: React.ReactNode;
    className?: string;
}

export function CodeBlock({ children, className }: CodeBlockProps) {
    const [copied, setCopied] = React.useState(false);

    // Extract language from className (e.g., "hljs language-typescript" -> "typescript")
    const language = className
        ?.split(" ")
        .find((c) => c.startsWith("language-"))
        ?.replace("language-", "") || "code";

    // Get the code content from children
    const getCodeContent = (): string => {
        if (typeof children === "string") return children;
        if (React.isValidElement(children)) {
            const props = children.props as { children?: React.ReactNode };
            if (typeof props.children === "string") return props.children;
        }
        return "";
    };

    const handleCopy = async () => {
        const code = getCodeContent();
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="group/code relative my-3 overflow-hidden rounded-xl border border-border/50 bg-muted/50">
            {/* Header with language and copy button */}
            <div className="flex items-center justify-between border-b border-border/50 bg-muted/30 px-4 py-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {language}
                </span>
                <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                        "h-7 w-7 opacity-0 transition-all group-hover/code:opacity-100",
                        copied && "text-green-500 opacity-100"
                    )}
                    onClick={handleCopy}
                >
                    {copied ? (
                        <Check className="h-3.5 w-3.5" />
                    ) : (
                        <Copy className="h-3.5 w-3.5" />
                    )}
                </Button>
            </div>
            {/* Code content */}
            <pre className={cn("overflow-x-auto p-4 text-sm", className)}>
                {children}
            </pre>
        </div>
    );
}

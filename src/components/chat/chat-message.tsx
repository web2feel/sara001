"use client";

import * as React from "react";
import { User, Copy, Check, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { CodeBlock } from "./code-block";
import type { ChatMessage } from "@/types/chat";
import { useChatStore } from "@/lib/store";

interface ChatMessageProps {
    message: ChatMessage;
    isStreaming?: boolean;
}

export function ChatMessageComponent({
    message,
    isStreaming = false,
}: ChatMessageProps) {
    const [copied, setCopied] = React.useState(false);
    const user = useChatStore((state) => state.user);
    const isUser = message.role === "user";

    const handleCopy = async () => {
        await navigator.clipboard.writeText(message.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div
            className={cn(
                "group flex gap-4 px-4 py-4 mx-0 rounded-xl animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
                isUser
                    ? "bg-muted/30 border border-border/50"
                    : "bg-background/60 border border-border/50"
            )}
        >
            {/* Avatar */}
            <Avatar className="h-8 w-8 shrink-0 border border-border/50">
                {isUser && user?.avatarUrl ? (
                    <AvatarImage src={user.avatarUrl} alt={user.login || "User"} />
                ) : null}
                <AvatarFallback className={cn(
                    "text-muted-foreground",
                    isUser ? "bg-muted" : "bg-primary/10"
                )}>
                    {isUser ? (
                        <User className="h-4 w-4" />
                    ) : (
                        <Sparkles className="h-4 w-4 text-primary" />
                    )}
                </AvatarFallback>
            </Avatar>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
                {/* Header with name and actions */}
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">
                        {isUser ? (user?.login || "You") : "SARA"}
                    </span>
                    {!isUser && !isStreaming && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className={cn(
                                        "h-6 w-6 opacity-0 transition-all group-hover:opacity-100",
                                        copied && "text-green-500"
                                    )}
                                    onClick={handleCopy}
                                >
                                    {copied ? (
                                        <Check className="h-3.5 w-3.5" />
                                    ) : (
                                        <Copy className="h-3.5 w-3.5" />
                                    )}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top">
                                <p>{copied ? "Copied!" : "Copy message"}</p>
                            </TooltipContent>
                        </Tooltip>
                    )}
                </div>

                {/* Message content */}
                <div
                    className={cn(
                        "prose max-w-none dark:prose-invert",
                        "prose-p:mb-8 prose-p:leading-7",
                        "prose-pre:my-0 prose-pre:bg-transparent prose-pre:border-0",
                        "prose-code:rounded-md prose-code:bg-muted/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-md prose-code:before:content-none prose-code:after:content-none",
                        "prose-headings:font-semibold prose-headings:tracking-tight prose-headings:mt-4 prose-headings:mb-2",
                        "prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5",
                        "prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline"
                    )}
                >
                    {isStreaming && !message.content ? (
                        <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" />
                        </div>
                    ) : (
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[rehypeHighlight]}
                            components={{
                                pre: ({ children }) => <>{children}</>,
                                code: ({ className, children, ...props }) => {
                                    const isInline = !className;
                                    if (isInline) {
                                        return (
                                            <code className="rounded-md bg-muted/50 px-1.5 py-0.5 font-mono text-sm" {...props}>
                                                {children}
                                            </code>
                                        );
                                    }
                                    return (
                                        <CodeBlock className={className}>
                                            {children}
                                        </CodeBlock>
                                    );
                                },
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    )}
                </div>
            </div>
        </div>
    );
}

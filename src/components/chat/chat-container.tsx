"use client";

import * as React from "react";
import { Sparkles, ArrowRight, Brain, Code, Bug, PenTool } from "lucide-react";
import { ChatInput } from "./chat-input";
import { ChatMessageComponent } from "./chat-message";
import { ModelSelector } from "./model-selector";
import type { ChatMessage, Model } from "@/types/chat";

interface ChatContainerProps {
    messages: ChatMessage[];
    models: Model[];
    selectedModel: string;
    onModelChange: (modelId: string) => void;
    onSendMessage: (content: string) => void;
    onStopGeneration?: () => void;
    isGenerating: boolean;
    streamingContent?: string;
}

const QUICK_PROMPTS = [
    { label: "Explain a concept", prompt: "Explain quantum computing in simple terms", icon: Brain },
    { label: "Write code", prompt: "Write a Python function to sort a list", icon: Code },
    { label: "Debug help", prompt: "Help me debug this code error", icon: Bug },
    { label: "Creative writing", prompt: "Write a short story about AI", icon: PenTool },
];

export function ChatContainer({
    messages,
    models,
    selectedModel,
    onModelChange,
    onSendMessage,
    onStopGeneration,
    isGenerating,
    streamingContent,
}: ChatContainerProps) {
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const bottomRef = React.useRef<HTMLDivElement>(null);
    const [shouldAutoScroll, setShouldAutoScroll] = React.useState(true);

    // Auto-scroll logic
    React.useEffect(() => {
        if (shouldAutoScroll && bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, streamingContent, shouldAutoScroll]);

    // Handle user scroll to disable auto-scroll
    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const target = e.currentTarget;
        const isAtBottom = Math.abs(target.scrollHeight - target.scrollTop - target.clientHeight) < 50;
        setShouldAutoScroll(isAtBottom);
    };

    const showEmptyState = messages.length === 0 && !streamingContent;

    return (
        <div className="flex h-full flex-1 flex-col">
            {/* Model Selector */}
            <div className="flex h-14 items-center gap-2 border-b border-border/50 bg-background/80 px-4">
                <ModelSelector
                    models={models}
                    selectedModel={selectedModel}
                    onModelChange={onModelChange}
                    disabled={isGenerating}
                />
            </div>

            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto"
                onScroll={handleScroll}
            >
                {showEmptyState ? (
                    <div className="flex h-full flex-col items-center justify-center px-4 py-12">
                        <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-linear-to-br from-blue-500 to-purple-600 shadow-2xl shadow-purple-500/30">
                            <Sparkles className="h-10 w-10 text-white" />
                        </div>
                        <h1 className="mb-3 bg-linear-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
                            Hello! I&apos;m SARA
                        </h1>
                        <p className="mb-10 max-w-md text-center text-muted-foreground text-lg">
                            Your Smart AI Response Assistant. I&apos;m here to help you with
                            coding, writing, analysis, and more.
                        </p>

                        <div className="grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
                            {QUICK_PROMPTS.map((item) => (
                                <button
                                    key={item.label}
                                    className="group relative flex h-auto flex-col items-start gap-4 rounded-2xl border border-white/5 bg-muted/5 p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:bg-muted/10 hover:shadow-xl hover:shadow-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                                    onClick={() => onSendMessage(item.prompt)}
                                >
                                    <div className="flex w-full items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary/20 group-hover:scale-110">
                                            <item.icon className="h-6 w-6" />
                                        </div>
                                        <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100 group-hover:text-primary" />
                                    </div>

                                    <div className="space-y-1">
                                        <h3 className="font-semibold text-foreground tracking-tight transition-colors group-hover:text-primary">
                                            {item.label}
                                        </h3>
                                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                                            {item.prompt}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="mx-auto max-w-4xl flex flex-col space-y-4 py-4">
                        {messages.map((message) => (
                            <ChatMessageComponent key={message.id} message={message} />
                        ))}
                        {streamingContent && (
                            <ChatMessageComponent
                                message={{
                                    id: "streaming",
                                    conversationId: "",
                                    role: "assistant",
                                    content: streamingContent,
                                    createdAt: new Date(),
                                }}
                                isStreaming
                            />
                        )}
                        <div ref={bottomRef} />
                    </div>
                )}
            </div>

            {/* Input Area */}
            <ChatInput
                onSend={onSendMessage}
                onStop={onStopGeneration}
                isGenerating={isGenerating}
            />
        </div>
    );
}

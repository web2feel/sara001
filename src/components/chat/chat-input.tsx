"use client";

import * as React from "react";
import { Square, Loader2, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PromptInput } from "@/components/ui/prompt-input";
import { cn } from "@/lib/utils";

interface ChatInputProps {
    onSend: (content: string) => void;
    onStop?: () => void;
    isGenerating: boolean;
    disabled?: boolean;
}

export function ChatInput({
    onSend,
    onStop,
    isGenerating,
    disabled = false,
}: ChatInputProps) {
    const [input, setInput] = React.useState("");
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim() || isGenerating || disabled) return;

        onSend(input.trim());
        setInput("");
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div className="bg-background/10 p-4 backdrop-blur-xl">
            <form
                onSubmit={handleSubmit}
                className="relative mx-auto max-w-4xl"
            >
                <div className="relative flex items-end gap-2 rounded-lg border border-border/50 bg-secondary/60 p-2 transition-all focus-within:border-border/80 focus-within:bg-secondary/70 focus-within:ring-0 focus-within:ring-ring/0">
                    <PromptInput
                        ref={textareaRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask me anything..."
                        disabled={disabled}
                        className={cn(
                            "max-h-[200px] min-h-[50px] flex-1 resize-none border-0 bg-transparent py-3 pl-4 pr-32 text-base shadow-none placeholder:text-muted-foreground/50 focus-visible:ring-0",
                            disabled && "cursor-not-allowed opacity-50"
                        )}
                        minRows={1}
                        maxRows={8}
                    />

                    <div className="absolute bottom-2 right-2 flex items-center gap-2">

                        {isGenerating ? (
                            <Button
                                type="button"
                                size="icon"
                                variant="destructive"
                                className="h-9 w-9 rounded-full shadow-sm hover:scale-105 transition-all"
                                onClick={onStop}
                            >
                                <Square className="h-4 w-4 fill-current" />
                                <span className="sr-only">Stop generating</span>
                            </Button>
                        ) : (
                            <Button
                                type="submit"
                                size="icon"
                                disabled={!input.trim() || disabled}
                                className={cn(
                                    "h-9 w-9 rounded-full transition-all shadow-sm hover:scale-105",
                                    input.trim()
                                        ? "bg-foreground text-background hover:bg-foreground/90"
                                        : "bg-muted-foreground/20 text-muted-foreground"
                                )}
                            >
                                {disabled ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <ArrowUp className="h-5 w-5" />
                                )}
                                <span className="sr-only">Send message</span>
                            </Button>
                        )}
                    </div>
                </div>

                <p className="mt-2 text-center text-xs text-muted-foreground/50">
                    SARA can make mistakes. Consider checking important information.
                </p>
            </form>
        </div>
    );
}

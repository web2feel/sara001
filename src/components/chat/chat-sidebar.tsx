"use client";

import { Plus, MessageSquare, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Conversation } from "@/types/chat";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface ChatSidebarProps {
    conversations: Conversation[];
    currentConversationId: string | null;
    onNewChat: () => void;
    onSelectConversation: (id: string) => void;
    onDeleteConversation: (id: string) => void;
    isOpen: boolean;
}

function groupConversationsByDate(conversations: Conversation[]) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const groups: { label: string; conversations: Conversation[] }[] = [
        { label: "Today", conversations: [] },
        { label: "Yesterday", conversations: [] },
        { label: "Last 7 days", conversations: [] },
        { label: "Last 30 days", conversations: [] },
        { label: "Older", conversations: [] },
    ];

    conversations.forEach((conv) => {
        const convDate = new Date(conv.createdAt);
        if (convDate >= today) {
            groups[0].conversations.push(conv);
        } else if (convDate >= yesterday) {
            groups[1].conversations.push(conv);
        } else if (convDate >= lastWeek) {
            groups[2].conversations.push(conv);
        } else if (convDate >= lastMonth) {
            groups[3].conversations.push(conv);
        } else {
            groups[4].conversations.push(conv);
        }
    });

    return groups.filter((g) => g.conversations.length > 0);
}

export function ChatSidebar({
    conversations,
    currentConversationId,
    onNewChat,
    onSelectConversation,
    onDeleteConversation,
    isOpen,
}: ChatSidebarProps) {
    const groups = groupConversationsByDate(conversations);

    if (!isOpen) return null;

    return (
        <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border/50 bg-sidebar overflow-hidden">
            <div className="flex h-14 shrink-0 items-center border-b border-border/50 px-4">
                <Button
                    onClick={onNewChat}
                    className="w-full justify-start gap-2 bg-primary/10 text-primary hover:bg-primary/20"
                    variant="ghost"
                >
                    <Plus className="h-4 w-4" />
                    New Chat
                </Button>
            </div>



            <ScrollArea className="flex-1 overflow-hidden">
                <div className="px-2 py-2">
                    {groups.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <MessageSquare className="mb-2 h-8 w-8 text-muted-foreground/50" />
                            <p className="text-sm text-muted-foreground">No conversations yet</p>
                            <p className="text-xs text-muted-foreground/70">
                                Start a new chat to begin
                            </p>
                        </div>
                    ) : (
                        groups.map((group) => (
                            <div key={group.label} className="mb-6">
                                <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
                                    {group.label}
                                </h3>
                                <div className="space-y-1">
                                    {group.conversations.map((conv) => (
                                        <div
                                            key={conv.id}
                                            className={cn(
                                                "group flex items-center gap-1 rounded-lg px-3 py-2.5 text-sm transition-all cursor-pointer hover:scale-[1.02]",
                                                conv.id === currentConversationId
                                                    ? "bg-primary/10 text-primary shadow-sm shadow-primary/10"
                                                    : "text-muted-foreground hover:bg-accent/80 hover:text-foreground hover:shadow-sm"
                                            )}
                                        >
                                            <button
                                                onClick={() => onSelectConversation(conv.id)}
                                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                            >
                                                <MessageSquare className="h-4 w-4 shrink-0" />
                                                <span className="truncate">{conv.title}</span>
                                            </button>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onDeleteConversation(conv.id);
                                                        }}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Delete conversation</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </ScrollArea>
        </aside>
    );
}

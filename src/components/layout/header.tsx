"use client";

import { Sparkles, PanelLeftClose, PanelLeft, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useChatStore } from "@/lib/store";

interface HeaderProps {
    isSidebarOpen: boolean;
    onToggleSidebar: () => void;
}

export function Header({ isSidebarOpen, onToggleSidebar }: HeaderProps) {
    const user = useChatStore((state) => state.user);
    return (
        <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border/50 bg-background/80 px-4 backdrop-blur-xl">
            <div className="flex items-center gap-3">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-muted-foreground hover:text-foreground"
                            onClick={onToggleSidebar}
                        >
                            {isSidebarOpen ? (
                                <PanelLeftClose className="h-4 w-4" />
                            ) : (
                                <PanelLeft className="h-4 w-4" />
                            )}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{isSidebarOpen ? "Close sidebar" : "Open sidebar"}</p>
                    </TooltipContent>
                </Tooltip>

                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20">
                        <Sparkles className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-2xl font-semibold tracking-tight">Sara</span>
                </div>
            </div>

            {user?.isAuthenticated ? (
                <div className="flex items-center gap-2 rounded-full border border-border/50 bg-muted/30 px-3 py-1">
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75"></span>
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                    </span>
                    <Bot className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">
                        Copilot Online
                    </span>
                </div>
            ) : (
                <div className="flex items-center gap-2 rounded-full border border-border/50 bg-muted/30 px-3 py-1">
                    <span className="relative flex h-2 w-2">
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-gray-400"></span>
                    </span>
                    <Bot className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">
                        Offline
                    </span>
                </div>
            )}
        </header>
    );
}

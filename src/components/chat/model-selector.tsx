"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import type { Model } from "@/types/chat";

interface ModelSelectorProps {
    models: Model[];
    selectedModel: string;
    onModelChange: (modelId: string) => void;
    disabled?: boolean;
}

export function ModelSelector({
    models,
    selectedModel,
    onModelChange,
    disabled = false,
}: ModelSelectorProps) {
    const [open, setOpen] = React.useState(false);

    const currentModel = models.find((m) => m.id === selectedModel);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    role="combobox"
                    aria-expanded={open}
                    disabled={disabled}
                    className="h-9 justify-between gap-2 px-3 text-sm font-normal text-muted-foreground hover:text-foreground"
                >
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{currentModel?.name || selectedModel || "Select model"}</span>
                    </div>
                    <ChevronsUpDown className="h-3.5 w-3.5 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[280px] p-0" align="start">
                <Command>
                    <CommandInput placeholder="Search models..." />
                    <CommandList>
                        <CommandEmpty>No models found.</CommandEmpty>
                        <CommandGroup heading="Available Models">
                            {models.map((model) => (
                                <CommandItem
                                    key={model.id}
                                    value={model.id}
                                    onSelect={() => {
                                        onModelChange(model.id);
                                        setOpen(false);
                                    }}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex flex-col">
                                        <span className="font-medium">{model.name}</span>
                                        {model.description && (
                                            <span className="text-xs text-muted-foreground">
                                                {model.description}
                                            </span>
                                        )}
                                    </div>
                                    <Check
                                        className={cn(
                                            "h-4 w-4",
                                            selectedModel === model.id ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}

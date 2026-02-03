"use client";

import * as React from "react";
import TextareaAutosize, {
    TextareaAutosizeProps,
} from "react-textarea-autosize";
import { cn } from "@/lib/utils";

export interface PromptInputProps
    extends Omit<TextareaAutosizeProps, "style"> {
    className?: string;
}

const PromptInput = React.forwardRef<HTMLTextAreaElement, PromptInputProps>(
    ({ className, minRows = 1, maxRows = 8, ...props }, ref) => {
        return (
            <TextareaAutosize
                minRows={minRows}
                maxRows={maxRows}
                className={cn(
                    "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                ref={ref}
                {...props}
            />
        );
    }
);
PromptInput.displayName = "PromptInput";

export { PromptInput };

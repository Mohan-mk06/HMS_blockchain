import * as React from "react"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

const badgeVariants = cva(
    "inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold transition-all uppercase tracking-wider",
    {
        variants: {
            variant: {
                default:
                    "border-transparent bg-primary/10 text-primary shadow-sm",
                secondary:
                    "border-transparent bg-secondary/10 text-secondary shadow-sm",
                destructive:
                    "border-transparent bg-destructive/10 text-destructive shadow-sm",
                success:
                    "border-transparent bg-success/10 text-success shadow-sm",
                warning:
                    "border-transparent bg-warning/10 text-warning shadow-sm",
                outline: "text-slate-600 border-slate-200 bg-white",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

function Badge({
    className,
    variant,
    ...props
}) {
    return (<div className={cn(badgeVariants({ variant }), className)} {...props} />);
}

export { Badge, badgeVariants }

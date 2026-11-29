import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-field bg-page px-4 py-3 text-body text-ink transition-colors outline-none placeholder:text-ink-muted focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:bg-warning-tint aria-invalid:outline-2 aria-invalid:outline-warning-ink",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

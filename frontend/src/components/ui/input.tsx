import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-touch w-full min-w-0 rounded-field bg-page px-4 text-body text-ink transition-colors outline-none placeholder:text-ink-muted file:inline-flex file:h-8 file:border-0 file:bg-transparent file:font-semibold focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:bg-warning-tint aria-invalid:outline-2 aria-invalid:outline-warning-ink",
        className
      )}
      {...props}
    />
  )
}

export { Input }

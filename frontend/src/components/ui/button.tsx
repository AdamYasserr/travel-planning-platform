import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:focus-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:outline-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-action text-on-action hover:bg-action-hover",
        outline: "bg-surface text-ink hover:bg-tint-sage aria-expanded:bg-tint-sage",
        secondary: "bg-tint-sage text-ink hover:bg-tint-sand aria-expanded:bg-tint-sand",
        ghost: "text-ink hover:bg-tint-sage aria-expanded:bg-tint-sage",
        destructive: "bg-route-3 text-on-action hover:bg-route-3/90",
        link: "text-action underline-offset-4 hover:underline",
      },
      size: {
        default: "h-touch px-5 text-body",
        sm: "h-touch px-4 text-caption",
        lg: "h-14 px-6 text-lead",
        icon: "size-touch",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

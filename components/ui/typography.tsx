import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const typographyVariants = cva("font-sans text-foreground", {
  variants: {
    size: {
      sm: "text-sm",
      base: "text-base",
      lg: "text-lg",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
    },
    muted: {
      true: "text-muted-foreground",
      false: "",
    },
  },
  defaultVariants: {
    size: "base",
    weight: "normal",
    muted: false,
  },
})

type TypographyProps<T extends React.ElementType = "p"> = {
  as?: T
  className?: string
} & VariantProps<typeof typographyVariants> &
  Omit<React.ComponentPropsWithoutRef<T>, "as" | "className">

function Typography<T extends React.ElementType = "p">({
  as,
  size,
  weight,
  muted,
  className,
  ...props
}: TypographyProps<T>) {
  const Component = as ?? "p"

  return (
    <Component
      className={cn(typographyVariants({ size, weight, muted, className }))}
      {...props}
    />
  )
}

export { Typography, typographyVariants }

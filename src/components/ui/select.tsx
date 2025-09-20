import * as React from "react"
import { cn } from "@/lib/utils"

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, children, ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-sm font-playful font-bold text-fairy-purple">
            {label}
          </label>
        )}
        <select
          className={cn(
            "flex h-12 w-full rounded-2xl border-2 border-princess-pink/30 bg-white/90 backdrop-blur-sm px-4 py-3 text-sm font-cute text-fairy-purple focus:border-princess-pink focus:outline-none focus:ring-2 focus:ring-princess-pink/20 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 shadow-sm hover:shadow-md",
            error && "border-red-400 focus:border-red-400 focus:ring-red-400/20",
            className
          )}
          ref={ref}
          {...props}
        >
          {children}
        </select>
        {error && (
          <p className="text-sm text-red-500 font-cute">{error}</p>
        )}
      </div>
    )
  }
)
Select.displayName = "Select"

export { Select }
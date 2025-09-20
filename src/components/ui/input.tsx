import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-sm font-playful font-bold text-fairy-purple">
            {label}
          </label>
        )}
        <input
          type={type}
          className={cn(
            "flex h-12 w-full rounded-2xl border-2 border-princess-pink/30 bg-white/90 backdrop-blur-sm px-4 py-3 text-sm font-cute text-fairy-purple placeholder:text-fairy-purple/50 focus:border-princess-pink focus:outline-none focus:ring-2 focus:ring-princess-pink/20 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 shadow-sm hover:shadow-md",
            error && "border-red-400 focus:border-red-400 focus:ring-red-400/20",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="text-sm text-red-500 font-cute">{error}</p>
        )}
      </div>
    )
  }
)
Input.displayName = "Input"

export { Input }
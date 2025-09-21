'use client'

import { cn } from '@/lib/utils'
import { AlertTriangle, X } from 'lucide-react'

export interface SizeButtonProps {
    size: string
    isSelected: boolean
    stockStatus: 'available' | 'low' | 'out-of-stock' | 'loading'
    availableQuantity?: number
    onClick: (size: string) => void
    disabled?: boolean
}

export function SizeButton({
    size,
    isSelected,
    stockStatus,
    availableQuantity = 0,
    onClick,
    disabled = false
}: SizeButtonProps) {
    const isOutOfStock = stockStatus === 'out-of-stock'
    const isLowStock = stockStatus === 'low'
    const isLoading = stockStatus === 'loading'
    const isDisabled = disabled || isOutOfStock

    const handleClick = () => {
        if (!isDisabled) {
            onClick(size)
        }
    }

    return (
        <button
            onClick={handleClick}
            disabled={isDisabled}
            className={cn(
                'group relative py-2 px-3 rounded-lg border-2 font-cute font-medium transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-princess-pink/50 focus:ring-offset-2',
                {
                    // Selected state
                    'border-princess-pink bg-princess-pink text-white': isSelected && !isOutOfStock,

                    // Available state
                    'border-gray-200 text-fairy-purple hover:border-princess-pink/50 hover:bg-princess-pink/5':
                        !isSelected && stockStatus === 'available',

                    // Low stock state
                    'border-orange-300 text-orange-700 bg-orange-50 hover:border-orange-400':
                        !isSelected && isLowStock,

                    // Out of stock state
                    'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed': isOutOfStock,

                    // Loading state
                    'border-gray-200 text-gray-400 bg-gray-50 cursor-wait': isLoading,

                    // Disabled state
                    'opacity-50 cursor-not-allowed': disabled && !isOutOfStock
                }
            )}
        >
            <div className="flex items-center justify-center space-x-1">
                <span className={cn(
                    'text-sm',
                    isOutOfStock && 'line-through'
                )}>
                    {size}
                </span>

                {/* Stock status indicators */}
                {isLowStock && !isSelected && (
                    <AlertTriangle className="h-3 w-3 text-orange-500" />
                )}

                {isOutOfStock && (
                    <X className="h-3 w-3 text-gray-400" />
                )}

                {isLoading && (
                    <div className="h-3 w-3 border border-gray-300 border-t-transparent rounded-full animate-spin" />
                )}
            </div>

            {/* Low stock tooltip */}
            {isLowStock && (
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-orange-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                    Only {availableQuantity} left
                </div>
            )}

            {/* Out of stock tooltip */}
            {isOutOfStock && (
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                    Out of stock
                </div>
            )}
        </button>
    )
}

// Loading skeleton for size buttons
export function SizeButtonSkeleton() {
    return (
        <div className="py-2 px-3 rounded-lg border-2 border-gray-200 bg-gray-100 animate-pulse">
            <div className="h-4 w-6 bg-gray-300 rounded"></div>
        </div>
    )
}
import React, { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

export interface ToastProps {
    id: string
    message: string
    type: 'success' | 'error' | 'info'
    duration?: number
    action?: {
        label: string
        onClick: () => void
    }
    icon?: React.ReactNode
    onClose: (id: string) => void
}

export interface ToastOptions {
    duration?: number
    action?: {
        label: string
        onClick: () => void
    }
    icon?: React.ReactNode
}

const Toast: React.FC<ToastProps> = ({
    id,
    message,
    type,
    duration = 4000,
    action,
    icon,
    onClose
}) => {
    const [isVisible, setIsVisible] = useState(false)
    const [isExiting, setIsExiting] = useState(false)

    useEffect(() => {
        // Trigger entrance animation
        const timer = setTimeout(() => setIsVisible(true), 10)
        return () => clearTimeout(timer)
    }, [])

    useEffect(() => {
        if (duration > 0) {
            const timer = setTimeout(() => {
                handleClose()
            }, duration)
            return () => clearTimeout(timer)
        }
    }, [duration])

    const handleClose = () => {
        setIsExiting(true)
        setTimeout(() => {
            onClose(id)
        }, 300) // Match exit animation duration
    }

    const getTypeStyles = () => {
        switch (type) {
            case 'success':
                return 'bg-green-50 border-green-200 text-green-800'
            case 'error':
                return 'bg-red-50 border-red-200 text-red-800'
            case 'info':
                return 'bg-blue-50 border-blue-200 text-blue-800'
            default:
                return 'bg-gray-50 border-gray-200 text-gray-800'
        }
    }

    const getIconColor = () => {
        switch (type) {
            case 'success':
                return 'text-green-500'
            case 'error':
                return 'text-red-500'
            case 'info':
                return 'text-blue-500'
            default:
                return 'text-gray-500'
        }
    }

    const getDefaultIcon = () => {
        switch (type) {
            case 'success':
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                )
            case 'error':
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                )
            case 'info':
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                )
            default:
                return null
        }
    }

    return (
        <div
            className={cn(
                'relative flex items-start gap-3 p-4 rounded-lg border shadow-lg backdrop-blur-sm transition-all duration-300 ease-in-out transform max-w-sm w-full',
                getTypeStyles(),
                isVisible && !isExiting
                    ? 'translate-x-0 opacity-100 scale-100'
                    : 'translate-x-full opacity-0 scale-95',
                isExiting && 'translate-x-full opacity-0 scale-95'
            )}
            role="alert"
            aria-live="polite"
        >
            {/* Icon */}
            <div className={cn('flex-shrink-0 mt-0.5', getIconColor())}>
                {icon || getDefaultIcon()}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium leading-5">{message}</p>
                {action && (
                    <div className="mt-2">
                        <button
                            onClick={action.onClick}
                            className={cn(
                                'text-xs font-medium underline hover:no-underline focus:outline-none focus:ring-2 focus:ring-offset-2 rounded',
                                type === 'success' && 'text-green-700 focus:ring-green-500',
                                type === 'error' && 'text-red-700 focus:ring-red-500',
                                type === 'info' && 'text-blue-700 focus:ring-blue-500'
                            )}
                        >
                            {action.label}
                        </button>
                    </div>
                )}
            </div>

            {/* Close button */}
            <button
                onClick={handleClose}
                className={cn(
                    'flex-shrink-0 ml-2 p-1 rounded-md hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors',
                    type === 'success' && 'text-green-500 focus:ring-green-500',
                    type === 'error' && 'text-red-500 focus:ring-red-500',
                    type === 'info' && 'text-blue-500 focus:ring-blue-500'
                )}
                aria-label="Close notification"
            >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>
        </div>
    )
}

export default Toast

export interface ToastContainerProps {
    toasts: (ToastProps & { id: string })[]
    onClose: (id: string) => void
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onClose }) => {
    if (toasts.length === 0) return null

    return (
        <div
            className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
            aria-live="polite"
            aria-label="Notifications"
        >
            {toasts.map((toast, index) => (
                <div
                    key={toast.id}
                    className="pointer-events-auto"
                    style={{
                        transform: `translateY(${index * 8}px)`,
                        zIndex: 50 - index
                    }}
                >
                    <Toast
                        {...toast}
                        onClose={onClose}
                    />
                </div>
            ))}
        </div>
    )
}
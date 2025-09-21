'use client'

import React, { createContext, useContext, useReducer, useCallback } from 'react'
import { ToastContainer } from '@/components/ui/toast'
import type { ToastProps, ToastOptions } from '@/components/ui/toast'

interface Toast extends Omit<ToastProps, 'onClose'> {
    id: string
}

interface ToastContextType {
    showToast: (message: string, type: 'success' | 'error' | 'info', options?: ToastOptions) => void
    hideToast: (id: string) => void
    clearAllToasts: () => void
}

interface ToastState {
    toasts: Toast[]
}

type ToastAction =
    | { type: 'ADD_TOAST'; payload: Toast }
    | { type: 'REMOVE_TOAST'; payload: string }
    | { type: 'CLEAR_ALL' }

const ToastContext = createContext<ToastContextType | undefined>(undefined)

const toastReducer = (state: ToastState, action: ToastAction): ToastState => {
    switch (action.type) {
        case 'ADD_TOAST':
            return {
                ...state,
                toasts: [...state.toasts, action.payload]
            }
        case 'REMOVE_TOAST':
            return {
                ...state,
                toasts: state.toasts.filter(toast => toast.id !== action.payload)
            }
        case 'CLEAR_ALL':
            return {
                ...state,
                toasts: []
            }
        default:
            return state
    }
}

const generateId = (): string => {
    return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(toastReducer, { toasts: [] })

    const showToast = useCallback((
        message: string,
        type: 'success' | 'error' | 'info',
        options: ToastOptions = {}
    ) => {
        const id = generateId()
        const toast: Toast = {
            id,
            message,
            type,
            duration: options.duration ?? 4000,
            action: options.action,
            icon: options.icon
        }

        dispatch({ type: 'ADD_TOAST', payload: toast })

        // Auto-remove toast after duration (if duration > 0)
        if (toast.duration && toast.duration > 0) {
            setTimeout(() => {
                dispatch({ type: 'REMOVE_TOAST', payload: id })
            }, toast.duration)
        }
    }, [])

    const hideToast = useCallback((id: string) => {
        dispatch({ type: 'REMOVE_TOAST', payload: id })
    }, [])

    const clearAllToasts = useCallback(() => {
        dispatch({ type: 'CLEAR_ALL' })
    }, [])

    const contextValue: ToastContextType = {
        showToast,
        hideToast,
        clearAllToasts
    }

    return (
        <ToastContext.Provider value={contextValue}>
            {children}
            <ToastContainer
                toasts={state.toasts.map(toast => ({
                    ...toast,
                    onClose: hideToast
                }))}
                onClose={hideToast}
            />
        </ToastContext.Provider>
    )
}

export const useToast = (): ToastContextType => {
    const context = useContext(ToastContext)
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider')
    }
    return context
}
'use client'

import { Button } from '@/components/ui/button'
import { useToast } from '@/contexts/toast-context'

export default function TestToastPage() {
    const { showToast } = useToast()

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold mb-8">Toast Notification Test</h1>

            <div className="space-y-4">
                <Button
                    onClick={() => showToast('This is a success message! 🎉', 'success')}
                    className="bg-green-500 hover:bg-green-600"
                >
                    Show Success Toast
                </Button>

                <Button
                    onClick={() => showToast('This is an error message! ❌', 'error')}
                    className="bg-red-500 hover:bg-red-600"
                >
                    Show Error Toast
                </Button>

                <Button
                    onClick={() => showToast('This is an info message! ℹ️', 'info')}
                    className="bg-blue-500 hover:bg-blue-600"
                >
                    Show Info Toast
                </Button>

                <Button
                    onClick={() => showToast('Toast with action', 'info', {
                        action: {
                            label: 'Undo',
                            onClick: () => showToast('Action clicked!', 'success')
                        }
                    })}
                    className="bg-purple-500 hover:bg-purple-600"
                >
                    Show Toast with Action
                </Button>
            </div>
        </div>
    )
}
'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

interface LinkResult {
    success: boolean;
    message: string;
    data?: {
        customer: {
            id: string;
            email: string;
            name: string;
        };
        linkedOrders: number;
        totalOrders: number;
        wishlistItems: number;
        wishlistId: string;
    };
}

export function AccountDataLinker() {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<LinkResult | null>(null);

    const linkUserData = async () => {
        if (!session) return;

        setLoading(true);
        setResult(null);

        try {
            const response = await fetch('/api/debug/link-user-data', {
                method: 'POST',
            });

            const data = await response.json();
            setResult(data);
        } catch (error) {
            setResult({
                success: false,
                message: 'Failed to link user data. Please try again.',
            });
        } finally {
            setLoading(false);
        }
    };

    if (!session) {
        return null;
    }

    return (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                    <h3 className="text-sm font-medium text-blue-900">
                        Link Your Account Data
                    </h3>
                    <p className="text-sm text-blue-700 mt-1">
                        If you don't see your orders or wishlist items, click the button below to link your existing data to your account.
                    </p>

                    <div className="mt-4">
                        <Button
                            onClick={linkUserData}
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700"
                            size="sm"
                        >
                            {loading ? (
                                <>
                                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                    Linking Data...
                                </>
                            ) : (
                                <>
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Link My Data
                                </>
                            )}
                        </Button>
                    </div>

                    {result && (
                        <div className={`mt-4 p-3 rounded-md ${result.success
                                ? 'bg-green-50 border border-green-200'
                                : 'bg-red-50 border border-red-200'
                            }`}>
                            <div className="flex items-start space-x-2">
                                {result.success ? (
                                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                                ) : (
                                    <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
                                )}
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${result.success ? 'text-green-900' : 'text-red-900'
                                        }`}>
                                        {result.message}
                                    </p>

                                    {result.success && result.data && (
                                        <div className="mt-2 text-sm text-green-700">
                                            <ul className="space-y-1">
                                                <li>• Linked {result.data.linkedOrders} new orders</li>
                                                <li>• Total orders: {result.data.totalOrders}</li>
                                                <li>• Wishlist items: {result.data.wishlistItems}</li>
                                            </ul>
                                            <p className="mt-2 text-xs">
                                                Refresh the page to see your updated data.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
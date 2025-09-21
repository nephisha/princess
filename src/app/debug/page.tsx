'use client';

import { useState } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';

export default function DebugPage() {
    const { data: session, status } = useSession();
    const [debugInfo, setDebugInfo] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const fetchDebugInfo = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/debug/user-info');
            const data = await response.json();
            setDebugInfo(data);
        } catch (error) {
            console.error('Error fetching debug info:', error);
        } finally {
            setLoading(false);
        }
    };

    const createTestData = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/debug/create-test-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: session?.user?.email || 'test@example.com',
                    name: session?.user?.name || 'Test User'
                })
            });
            const data = await response.json();
            console.log('Test data created:', data);
            alert('Test data created! Check the console for details.');
            fetchDebugInfo(); // Refresh debug info
        } catch (error) {
            console.error('Error creating test data:', error);
        } finally {
            setLoading(false);
        }
    };

    const linkUserData = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/debug/link-user-data', {
                method: 'POST'
            });
            const data = await response.json();
            console.log('Link result:', data);
            alert('Data linking attempted! Check the console for details.');
            fetchDebugInfo(); // Refresh debug info
        } catch (error) {
            console.error('Error linking data:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Debug Page</h1>

                {/* Authentication Status */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4">Authentication Status</h2>
                    <div className="space-y-2">
                        <p><strong>Status:</strong> {status}</p>
                        <p><strong>User:</strong> {session?.user?.email || 'Not logged in'}</p>
                        <p><strong>Name:</strong> {session?.user?.name || 'N/A'}</p>
                        <p><strong>Role:</strong> {session?.user?.role || 'N/A'}</p>
                    </div>

                    <div className="mt-4 space-x-2">
                        {session ? (
                            <Button onClick={() => signOut()} variant="outline">
                                Sign Out
                            </Button>
                        ) : (
                            <Button onClick={() => signIn()}>
                                Sign In
                            </Button>
                        )}
                    </div>
                </div>

                {/* Debug Actions */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4">Debug Actions</h2>
                    <div className="space-x-2">
                        <Button
                            onClick={fetchDebugInfo}
                            disabled={loading}
                        >
                            Fetch Debug Info
                        </Button>
                        <Button
                            onClick={createTestData}
                            disabled={loading}
                            variant="outline"
                        >
                            Create Test Data
                        </Button>
                        {session && (
                            <Button
                                onClick={linkUserData}
                                disabled={loading}
                                variant="outline"
                            >
                                Link User Data
                            </Button>
                        )}
                    </div>
                </div>

                {/* Debug Information */}
                {debugInfo && (
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-xl font-semibold mb-4">Debug Information</h2>
                        <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
                            {JSON.stringify(debugInfo, null, 2)}
                        </pre>
                    </div>
                )}
            </div>
        </div>
    );
}
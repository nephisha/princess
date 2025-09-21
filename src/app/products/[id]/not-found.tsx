import Link from 'next/link';
import { ArrowLeft, Search, Home } from 'lucide-react';

export default function ProductNotFound() {
    return (
        <div className="min-h-screen bg-white flex items-center justify-center px-4">
            <div className="max-w-md w-full text-center">
                {/* 404 Illustration */}
                <div className="mb-8">
                    <div className="w-32 h-32 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                        <Search className="w-16 h-16 text-gray-400" />
                    </div>
                </div>

                {/* Error Message */}
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                    Product Not Found
                </h1>
                <p className="text-gray-600 mb-8 leading-relaxed">
                    Sorry, we couldn't find the product you're looking for. It may have been removed,
                    renamed, or is temporarily unavailable.
                </p>

                {/* Action Buttons */}
                <div className="space-y-4">
                    <Link
                        href="/products"
                        className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-md transition-colors duration-200"
                    >
                        <Search className="w-4 h-4" />
                        Browse All Products
                    </Link>

                    <Link
                        href="/"
                        className="w-full inline-flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-3 px-6 rounded-md transition-colors duration-200"
                    >
                        <Home className="w-4 h-4" />
                        Go to Homepage
                    </Link>

                    <button
                        onClick={() => window.history.back()}
                        className="w-full inline-flex items-center justify-center gap-2 text-gray-600 hover:text-gray-800 font-medium py-2 transition-colors duration-200"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Go Back
                    </button>
                </div>

                {/* Help Text */}
                <div className="mt-8 pt-8 border-t border-gray-200">
                    <p className="text-sm text-gray-500">
                        Need help finding something specific?{' '}
                        <Link href="/contact" className="text-blue-600 hover:text-blue-700 font-medium">
                            Contact our support team
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
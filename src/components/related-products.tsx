'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard } from './product-card';

interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    formattedPrice: string;
    currency: string;
    images: string[];
    category: string;
    sizes: string[];
    colors: string[];
    featured: boolean;
    active: boolean;
    inventory: {
        status: 'in_stock' | 'low_stock' | 'out_of_stock';
        totalQuantity: number;
    };
}

interface RelatedProductsProps {
    productId: string;
    title?: string;
    limit?: number;
    className?: string;
}

export default function RelatedProducts({
    productId,
    title = 'You might also like',
    limit = 8,
    className = ''
}: RelatedProductsProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);

    // Fetch related products
    useEffect(() => {
        const fetchRelatedProducts = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const response = await fetch(`/api/products/${productId}/related?limit=${limit}`);

                if (!response.ok) {
                    throw new Error('Failed to fetch related products');
                }

                const data = await response.json();

                if (data.success) {
                    setProducts(data.products || []);
                } else {
                    throw new Error(data.error || 'Failed to fetch related products');
                }
            } catch (err) {
                console.error('Error fetching related products:', err);
                setError(err instanceof Error ? err.message : 'Failed to load related products');
            } finally {
                setIsLoading(false);
            }
        };

        if (productId) {
            fetchRelatedProducts();
        }
    }, [productId, limit]);

    // Calculate how many products to show at once based on screen size
    const getProductsPerView = () => {
        if (typeof window === 'undefined') return 4;

        if (window.innerWidth >= 1280) return 4; // xl
        if (window.innerWidth >= 1024) return 3; // lg
        if (window.innerWidth >= 768) return 2;  // md
        return 1; // sm
    };

    const [productsPerView, setProductsPerView] = useState(4);

    useEffect(() => {
        const handleResize = () => {
            setProductsPerView(getProductsPerView());
        };

        handleResize(); // Set initial value
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const maxIndex = Math.max(0, products.length - productsPerView);

    const goToPrevious = () => {
        setCurrentIndex(prev => Math.max(0, prev - 1));
    };

    const goToNext = () => {
        setCurrentIndex(prev => Math.min(maxIndex, prev + 1));
    };

    const canGoPrevious = currentIndex > 0;
    const canGoNext = currentIndex < maxIndex;

    // Don't render if no products or still loading
    if (isLoading) {
        return (
            <div className={`related-products ${className}`}>
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div key={index} className="animate-pulse">
                            <div className="aspect-square bg-gray-200 rounded-lg mb-4"></div>
                            <div className="h-4 bg-gray-200 rounded mb-2"></div>
                            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error || products.length === 0) {
        return null; // Don't show anything if there's an error or no products
    }

    return (
        <div className={`related-products ${className}`}>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">{title}</h2>

                {products.length > productsPerView && (
                    <div className="flex gap-2">
                        <button
                            onClick={goToPrevious}
                            disabled={!canGoPrevious}
                            className={`p-2 rounded-full border transition-all duration-200 ${canGoPrevious
                                ? 'border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700'
                                : 'border-gray-200 text-gray-400 cursor-not-allowed'
                                }`}
                            aria-label="Previous products"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                            onClick={goToNext}
                            disabled={!canGoNext}
                            className={`p-2 rounded-full border transition-all duration-200 ${canGoNext
                                ? 'border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700'
                                : 'border-gray-200 text-gray-400 cursor-not-allowed'
                                }`}
                            aria-label="Next products"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </div>

            <div className="relative overflow-hidden">
                <div
                    className="flex transition-transform duration-300 ease-in-out"
                    style={{
                        transform: `translateX(-${currentIndex * (100 / productsPerView)}%)`
                    }}
                >
                    {products.map((product) => (
                        <div
                            key={product.id}
                            className="flex-shrink-0 px-3 first:pl-0 last:pr-0"
                            style={{ width: `${100 / productsPerView}%` }}
                        >
                            <ProductCard
                                product={product}
                                className="h-full"
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* Dots indicator for mobile */}
            {products.length > productsPerView && productsPerView === 1 && (
                <div className="flex justify-center mt-6 gap-2">
                    {Array.from({ length: products.length }).map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentIndex(index)}
                            className={`w-2 h-2 rounded-full transition-all duration-200 ${index === currentIndex
                                ? 'bg-blue-600'
                                : 'bg-gray-300 hover:bg-gray-400'
                                }`}
                            aria-label={`Go to product ${index + 1}`}
                        />
                    ))}
                </div>
            )}

            {/* Progress indicator for desktop */}
            {products.length > productsPerView && productsPerView > 1 && (
                <div className="flex justify-center mt-6">
                    <div className="text-sm text-gray-500">
                        {currentIndex + 1} - {Math.min(currentIndex + productsPerView, products.length)} of {products.length}
                    </div>
                </div>
            )}
        </div>
    );
}
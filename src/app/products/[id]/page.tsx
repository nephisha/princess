import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import ProductDetailClient from './product-detail-client';

interface ProductPageProps {
    params: { id: string };
}

// Helper function to fetch product data
async function getProduct(id: string) {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        const response = await fetch(`${baseUrl}/api/products/${id}?includeInventory=true`, {
            cache: 'no-store', // Always fetch fresh data for product details
        });

        if (!response.ok) {
            if (response.status === 404) {
                return null;
            }
            throw new Error('Failed to fetch product');
        }

        const data = await response.json();
        return data.success ? data.product : null;
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}

// Generate metadata for SEO
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
    const product = await getProduct(params.id);

    if (!product) {
        return {
            title: 'Product Not Found - Kids Dress Store',
            description: 'The requested product could not be found.',
        };
    }

    const images = Array.isArray(product.images) && product.images.length > 0
        ? product.images.slice(0, 4).map((image: string) => ({
            url: image,
            alt: product.name,
        }))
        : [];

    return {
        title: `${product.name} - Kids Dress Store`,
        description: product.description || `Beautiful ${product.name} for kids. Shop now at Kids Dress Store.`,
        keywords: [
            product.name,
            product.category,
            'kids dress',
            'children clothing',
            'kids fashion',
            'Indian kids wear'
        ].join(', '),
        openGraph: {
            title: `${product.name} - Kids Dress Store`,
            description: product.description || `Beautiful ${product.name} for kids. Shop now at Kids Dress Store.`,
            type: 'website',
            images,
            siteName: 'Kids Dress Store',
        },
        twitter: {
            card: 'summary_large_image',
            title: `${product.name} - Kids Dress Store`,
            description: product.description || `Beautiful ${product.name} for kids. Shop now at Kids Dress Store.`,
            images: images.length > 0 ? [images[0].url] : [],
        },
        alternates: {
            canonical: `/products/${params.id}`,
        },
    };
}

// Loading component
function ProductDetailLoading() {
    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumb skeleton */}
                <div className="mb-8">
                    <div className="flex items-center space-x-2 text-sm">
                        <div className="h-4 bg-gray-200 rounded w-12 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-1 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-1 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                    {/* Image gallery skeleton */}
                    <div className="space-y-4">
                        <div className="aspect-square bg-gray-200 rounded-lg animate-pulse"></div>
                        <div className="flex gap-2">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="w-16 h-16 bg-gray-200 rounded-md animate-pulse"></div>
                            ))}
                        </div>
                    </div>

                    {/* Product info skeleton */}
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <div className="h-8 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                            <div className="h-6 bg-gray-200 rounded w-1/4 animate-pulse"></div>
                            <div className="space-y-2">
                                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                                <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
                                <div className="h-4 bg-gray-200 rounded w-4/6 animate-pulse"></div>
                            </div>
                        </div>

                        {/* Variant selector skeleton */}
                        <div className="space-y-4">
                            <div className="h-5 bg-gray-200 rounded w-16 animate-pulse"></div>
                            <div className="flex gap-2">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <div key={i} className="h-10 w-12 bg-gray-200 rounded animate-pulse"></div>
                                ))}
                            </div>
                        </div>

                        {/* Add to cart skeleton */}
                        <div className="space-y-3">
                            <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
                            <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                </div>

                {/* Product information sections skeleton */}
                <div className="mt-16 space-y-1">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="border border-gray-200 rounded-lg p-4">
                            <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
                        </div>
                    ))}
                </div>

                {/* Related products skeleton */}
                <div className="mt-16">
                    <div className="h-8 bg-gray-200 rounded w-48 mb-6 animate-pulse"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="space-y-4">
                                <div className="aspect-square bg-gray-200 rounded-lg animate-pulse"></div>
                                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                                <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default async function ProductPage({ params }: ProductPageProps) {
    const product = await getProduct(params.id);

    if (!product) {
        notFound();
    }

    return (
        <Suspense fallback={<ProductDetailLoading />}>
            <ProductDetailClient product={product} />
        </Suspense>
    );
}
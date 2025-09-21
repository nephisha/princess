'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Heart, Share2, ShoppingCart, Truck, Shield, RotateCcw } from 'lucide-react';
import { useCartStore } from '@/lib/store';
import ProductImageGallery from '@/components/product-image-gallery';
import ProductVariantSelector from '@/components/product-variant-selector';
import ProductInformationSections from '@/components/product-information-sections';
import RelatedProducts from '@/components/related-products';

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
        availableSizes: string[];
    };
    seo: {
        title: string;
        description: string;
        keywords: string;
    };
}

interface ProductDetailClientProps {
    product: Product;
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
    const router = useRouter();
    const { addItem } = useCartStore();

    const [selectedVariant, setSelectedVariant] = useState<{
        size: string;
        color?: string;
        isAvailable: boolean;
        price: number;
    } | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);
    const [showShareMenu, setShowShareMenu] = useState(false);

    // Track recently viewed
    useEffect(() => {
        const trackView = async () => {
            try {
                await fetch('/api/customers/recently-viewed', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ productId: product.id }),
                });
            } catch (error) {
                console.error('Error tracking product view:', error);
            }
        };

        trackView();
    }, [product.id]);

    const handleVariantChange = (variant: { size: string; color?: string; isAvailable: boolean; price: number }) => {
        setSelectedVariant(variant);
    };

    const handleAddToCart = async () => {
        if (!selectedVariant || !selectedVariant.isAvailable) {
            return;
        }

        setIsAddingToCart(true);

        try {
            await addItem({
                id: product.id,
                name: product.name,
                price: product.price,
                images: product.images,
                size: selectedVariant.size,
                color: selectedVariant.color,
                quantity: quantity,
                maxQuantity: product.inventory.totalQuantity
            });

            // Show success feedback (you might want to add a toast notification here)
            console.log('Added to cart successfully');
        } catch (error) {
            console.error('Error adding to cart:', error);
            // Show error feedback
        } finally {
            setIsAddingToCart(false);
        }
    };

    const handleAddToWishlist = async () => {
        setIsAddingToWishlist(true);

        try {
            const response = await fetch('/api/wishlist/default/items', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    productId: product.id,
                    size: selectedVariant?.size,
                    color: selectedVariant?.color,
                }),
            });

            if (response.ok) {
                alert('Added to wishlist! 💖');
            } else {
                const errorData = await response.json();
                if (errorData.requiresAuth) {
                    alert('Please sign in to add items to your wishlist');
                } else {
                    alert('Failed to add to wishlist. Please try again.');
                }
            }
        } catch (error) {
            console.error('Error adding to wishlist:', error);
            alert('Failed to add to wishlist. Please try again.');
        } finally {
            setIsAddingToWishlist(false);
        }
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: product.name,
                    text: product.description,
                    url: window.location.href,
                });
            } catch (error) {
                console.error('Error sharing:', error);
            }
        } else {
            setShowShareMenu(!showShareMenu);
        }
    };

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setShowShareMenu(false);
            // Show success feedback
        } catch (error) {
            console.error('Error copying to clipboard:', error);
        }
    };

    const canAddToCart = selectedVariant && selectedVariant.isAvailable && quantity > 0;

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumb Navigation */}
                <nav className="mb-8" aria-label="Breadcrumb">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Link href="/" className="hover:text-gray-900 transition-colors">
                            Home
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link href="/products" className="hover:text-gray-900 transition-colors">
                            Products
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link
                            href={`/products?category=${encodeURIComponent(product.category)}`}
                            className="hover:text-gray-900 transition-colors"
                        >
                            {product.category}
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-gray-900 font-medium truncate">
                            {product.name}
                        </span>
                    </div>
                </nav>

                {/* Main Product Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                    {/* Product Images */}
                    <div className="order-1">
                        <ProductImageGallery
                            images={product.images.map((url, index) => ({
                                url,
                                alt: `${product.name} image ${index + 1}`,
                                order: index,
                                isMain: index === 0
                            }))}
                            productName={product.name}
                        />
                    </div>

                    {/* Product Information */}
                    <div className="order-2 space-y-6">
                        {/* Product Title and Category */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm text-blue-600 font-medium">
                                    {product.category}
                                </span>
                                {product.featured && (
                                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                                        Featured
                                    </span>
                                )}
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-4">
                                {product.name}
                            </h1>
                            <p className="text-gray-700 leading-relaxed">
                                {product.description}
                            </p>
                        </div>

                        {/* Variant Selection */}
                        <ProductVariantSelector
                            sizes={product.sizes}
                            colors={product.colors}
                            inventory={[]} // This would need to be properly mapped from the API
                            price={product.price}
                            currency={product.currency}
                            onVariantChange={handleVariantChange}
                        />

                        {/* Quantity Selector */}
                        {selectedVariant && selectedVariant.isAvailable && (
                            <div className="space-y-3">
                                <h3 className="text-sm font-medium text-gray-900">Quantity</h3>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-10 h-10 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                                        disabled={quantity <= 1}
                                    >
                                        -
                                    </button>
                                    <span className="w-12 text-center font-medium">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(Math.min(product.inventory.totalQuantity, quantity + 1))}
                                        className="w-10 h-10 rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                                        disabled={quantity >= product.inventory.totalQuantity}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="space-y-3">
                            <button
                                onClick={handleAddToCart}
                                disabled={!canAddToCart || isAddingToCart}
                                className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-md font-medium transition-all duration-200 ${canAddToCart && !isAddingToCart
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    }`}
                            >
                                <ShoppingCart className="w-5 h-5" />
                                {isAddingToCart ? 'Adding...' : 'Add to Cart'}
                            </button>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleAddToWishlist}
                                    disabled={isAddingToWishlist}
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-2 border border-gray-300 rounded-md font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                                >
                                    <Heart className="w-4 h-4" />
                                    {isAddingToWishlist ? 'Adding...' : 'Add to Wishlist'}
                                </button>

                                <div className="relative">
                                    <button
                                        onClick={handleShare}
                                        className="px-4 py-2 border border-gray-300 rounded-md font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        <Share2 className="w-4 h-4" />
                                    </button>

                                    {showShareMenu && (
                                        <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                                            <button
                                                onClick={copyToClipboard}
                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                            >
                                                Copy Link
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Product Features */}
                        <div className="border-t border-gray-200 pt-6">
                            <div className="grid grid-cols-1 gap-4">
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <Truck className="w-5 h-5 text-blue-600" />
                                    <span>Free shipping on orders over ₹999</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <RotateCcw className="w-5 h-5 text-blue-600" />
                                    <span>Easy 30-day returns</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <Shield className="w-5 h-5 text-blue-600" />
                                    <span>1-year quality guarantee</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Product Information Sections */}
                <div className="mt-16">
                    <ProductInformationSections
                        description={product.description}
                        specifications={{
                            material: 'Premium Cotton Blend',
                            careInstructions: [
                                'Machine wash cold with like colors',
                                'Do not bleach',
                                'Tumble dry low',
                                'Iron on low heat if needed'
                            ],
                            ageRange: '2-12 years',
                            season: 'All Season',
                            occasion: 'Casual, Party, Special Events',
                            features: [
                                'Soft and comfortable fabric',
                                'Durable construction',
                                'Easy care instructions',
                                'Available in multiple sizes'
                            ]
                        }}
                        reviews={[]} // This would be populated from an API
                        averageRating={0}
                        totalReviews={0}
                    />
                </div>

                {/* Related Products */}
                <div className="mt-16">
                    <RelatedProducts
                        productId={product.id}
                        title="You might also like"
                        limit={8}
                    />
                </div>
            </div>

            {/* Click outside handler for share menu */}
            {showShareMenu && (
                <div
                    className="fixed inset-0 z-0"
                    onClick={() => setShowShareMenu(false)}
                />
            )}
        </div>
    );
}
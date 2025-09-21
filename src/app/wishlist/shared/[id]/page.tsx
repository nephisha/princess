'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Heart, ShoppingCart, Package, Share2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/lib/store';
import { useToast } from '@/contexts/toast-context';
import Image from 'next/image';
import Link from 'next/link';

interface WishlistItem {
    id: string;
    productId: string;
    size?: string;
    color?: string;
    addedAt: string;
    product: {
        id: string;
        name: string;
        price: number;
        images: string[];
        category: string;
    };
}

interface SharedWishlist {
    id: string;
    name: string;
    isPublic: boolean;
    items: WishlistItem[];
    createdAt: string;
    updatedAt: string;
}

export default function SharedWishlistPage() {
    const params = useParams();
    const router = useRouter();
    const [wishlist, setWishlist] = useState<SharedWishlist | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const addToCart = useCartStore((state) => state.addItem);
    const { showToast } = useToast();

    const wishlistId = params.id as string;

    useEffect(() => {
        fetchSharedWishlist();
    }, [wishlistId]);

    const fetchSharedWishlist = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`/api/wishlist/${wishlistId}?includeItems=true`);

            if (!response.ok) {
                if (response.status === 404) {
                    setError('Wishlist not found or is not public');
                    return;
                }
                if (response.status === 403) {
                    setError('This wishlist is private');
                    return;
                }
                throw new Error('Failed to fetch wishlist');
            }

            const data = await response.json();

            if (data.success && data.wishlist) {
                if (!data.wishlist.isPublic) {
                    setError('This wishlist is private');
                    return;
                }
                setWishlist(data.wishlist);
            } else {
                setError('Wishlist not found');
            }
        } catch (error) {
            console.error('Error fetching shared wishlist:', error);
            setError('Failed to load wishlist');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async (item: WishlistItem) => {
        try {
            const success = await addToCart(item.product, item.size, item.color);
            if (success) {
                showToast(`Added ${item.product.name} to your cart! 🛒`, 'success');
            } else {
                showToast('Failed to add item to cart. Please check availability.', 'error');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            showToast('Failed to add item to cart.', 'error');
        }
    };

    const handleShare = async () => {
        try {
            await navigator.share({
                title: `${wishlist?.name} - Shared Wishlist`,
                text: `Check out this wishlist with ${wishlist?.items.length} items!`,
                url: window.location.href,
            });
        } catch (error) {
            // Fallback to copying URL
            navigator.clipboard.writeText(window.location.href);
            showToast('Link copied to clipboard!', 'success');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading wishlist...</p>
                </div>
            </div>
        );
    }

    if (error || !wishlist) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">{error || 'Wishlist not found'}</p>
                    <Button onClick={() => router.push('/')}>
                        Go Home
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <Heart className="h-8 w-8 text-pink-500" />
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">{wishlist.name}</h1>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Eye className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm text-gray-500">Shared Wishlist</span>
                                        <Badge variant="secondary" className="text-xs">
                                            Public
                                        </Badge>
                                    </div>
                                </div>
                            </div>

                            <Button
                                onClick={handleShare}
                                variant="outline"
                                className="flex items-center gap-2"
                            >
                                <Share2 className="h-4 w-4" />
                                Share
                            </Button>
                        </div>

                        <p className="text-gray-600">
                            {wishlist.items.length === 0
                                ? "This wishlist is empty"
                                : `${wishlist.items.length} item${wishlist.items.length !== 1 ? 's' : ''} in this wishlist`
                            }
                        </p>
                    </div>

                    {/* Wishlist Content */}
                    {wishlist.items.length === 0 ? (
                        <div className="text-center py-16">
                            <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">This wishlist is empty</h3>
                            <p className="text-gray-600 mb-6">The owner hasn't added any items yet</p>
                            <Button onClick={() => router.push('/')} className="bg-pink-500 hover:bg-pink-600">
                                Browse Products
                            </Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {wishlist.items.map((item) => (
                                <div key={item.id} className="group hover:shadow-lg transition-shadow bg-white rounded-lg border shadow-sm">
                                    <div className="p-4">
                                        {/* Product Image */}
                                        <Link href={`/products/${item.product.id}`}>
                                            <div className="aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden cursor-pointer">
                                                {item.product.images && item.product.images.length > 0 ? (
                                                    <Image
                                                        src={item.product.images[0]}
                                                        alt={item.product.name}
                                                        width={300}
                                                        height={300}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Package className="h-12 w-12 text-gray-400" />
                                                    </div>
                                                )}
                                            </div>
                                        </Link>

                                        {/* Product Info */}
                                        <div className="space-y-2">
                                            <Link href={`/products/${item.product.id}`}>
                                                <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-pink-600 cursor-pointer">
                                                    {item.product.name}
                                                </h3>
                                            </Link>

                                            <div className="flex items-center gap-2">
                                                <span className="text-lg font-bold text-pink-600">
                                                    ₹{Number(item.product.price).toFixed(2)}
                                                </span>
                                                <Badge variant="secondary" className="text-xs">
                                                    {item.product.category}
                                                </Badge>
                                            </div>

                                            {/* Size and Color */}
                                            {(item.size || item.color) && (
                                                <div className="flex gap-2 text-sm text-gray-600">
                                                    {item.size && <span>Size: {item.size}</span>}
                                                    {item.color && <span>Color: {item.color}</span>}
                                                </div>
                                            )}

                                            {/* Added Date */}
                                            <p className="text-xs text-gray-500">
                                                Added {new Date(item.addedAt).toLocaleDateString()}
                                            </p>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex gap-2 mt-4">
                                            <Button
                                                onClick={() => handleAddToCart(item)}
                                                className="flex-1 bg-pink-500 hover:bg-pink-600"
                                                size="sm"
                                            >
                                                <ShoppingCart className="h-4 w-4 mr-1" />
                                                Add to Cart
                                            </Button>
                                            <Link href={`/products/${item.product.id}`}>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="text-gray-600 hover:text-gray-800"
                                                >
                                                    View
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Footer */}
                    <div className="mt-12 text-center">
                        <p className="text-gray-500 text-sm">
                            Created {new Date(wishlist.createdAt).toLocaleDateString()}
                            {wishlist.updatedAt !== wishlist.createdAt && (
                                <span> • Updated {new Date(wishlist.updatedAt).toLocaleDateString()}</span>
                            )}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
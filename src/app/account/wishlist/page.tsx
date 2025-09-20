'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Heart, Trash2, ShoppingCart, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
// Using div instead of Card component
import { Badge } from '@/components/ui/badge';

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

interface Wishlist {
  id: string;
  name: string;
  isDefault: boolean;
  items: WishlistItem[];
}

export default function WishlistPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [wishlists, setWishlists] = useState<Wishlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session) {
      router.push('/auth/signin');
      return;
    }

    fetchWishlists();
  }, [session, status, router]);

  const fetchWishlists = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/wishlist');
      
      if (!response.ok) {
        throw new Error('Failed to fetch wishlists');
      }
      
      const data = await response.json();
      setWishlists(data.wishlists || []);
    } catch (error) {
      console.error('Error fetching wishlists:', error);
      setError('Failed to load wishlists');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (wishlistId: string, itemId: string) => {
    try {
      const response = await fetch(`/api/wishlist/${wishlistId}/items/${itemId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to remove item');
      }
      
      // Refresh wishlists
      fetchWishlists();
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const addToCart = async (item: WishlistItem) => {
    try {
      // Add to cart logic would go here
      console.log('Adding to cart:', item);
      // For now, just show a success message
      alert('Item added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={fetchWishlists}>Try Again</Button>
        </div>
      </div>
    );
  }

  const defaultWishlist = wishlists.find(w => w.isDefault) || wishlists[0];
  const totalItems = defaultWishlist?.items?.length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Heart className="h-8 w-8 text-pink-500" />
              <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
            </div>
            <p className="text-gray-600">
              {totalItems === 0 
                ? "Your wishlist is empty. Start adding items you love!"
                : `${totalItems} item${totalItems !== 1 ? 's' : ''} in your wishlist`
              }
            </p>
          </div>

          {/* Wishlist Content */}
          {totalItems === 0 ? (
            <div className="text-center py-16">
              <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h3>
              <p className="text-gray-600 mb-6">Discover amazing products and save your favorites here</p>
              <Button onClick={() => router.push('/')} className="bg-pink-500 hover:bg-pink-600">
                Start Shopping
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {defaultWishlist?.items?.map((item) => (
                <div key={item.id} className="group hover:shadow-lg transition-shadow bg-white rounded-lg border shadow-sm">
                  <div className="p-4">
                    {/* Product Image */}
                    <div className="aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden">
                      {item.product.images && item.product.images.length > 0 ? (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="space-y-2">
                      <h3 className="font-semibold text-gray-900 line-clamp-2">
                        {item.product.name}
                      </h3>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-pink-600">
                          ${item.product.price.toFixed(2)}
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
                        onClick={() => addToCart(item)}
                        className="flex-1 bg-pink-500 hover:bg-pink-600"
                        size="sm"
                      >
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        Add to Cart
                      </Button>
                      <Button
                        onClick={() => removeFromWishlist(defaultWishlist.id, item.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
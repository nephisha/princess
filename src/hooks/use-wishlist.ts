'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export interface WishlistItem {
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

export function useWishlist() {
  const { data: session } = useSession();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = async () => {
    if (!session) return;
    
    try {
      setLoading(true);
      const response = await fetch('/api/wishlist?includeItems=true');
      if (response.ok) {
        const data = await response.json();
        const defaultWishlist = data.wishlists?.find((w: any) => w.isDefault) || data.wishlists?.[0];
        setItems(defaultWishlist?.items || []);
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToWishlist = async (productId: string, size?: string, color?: string) => {
    if (!session) {
      alert('Please sign in to add items to your wishlist');
      return false;
    }

    try {
      const response = await fetch('/api/wishlist/default/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId,
          size,
          color,
        }),
      });

      if (response.ok) {
        await fetchWishlist(); // Refresh the wishlist
        return true;
      } else {
        const error = await response.json();
        console.error('Error adding to wishlist:', error);
        return false;
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      return false;
    }
  };

  const removeFromWishlist = async (productId: string, size?: string, color?: string) => {
    if (!session) return false;

    try {
      const response = await fetch('/api/wishlist/default/items', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId,
          size,
          color,
        }),
      });

      if (response.ok) {
        await fetchWishlist(); // Refresh the wishlist
        return true;
      } else {
        const error = await response.json();
        console.error('Error removing from wishlist:', error);
        return false;
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      return false;
    }
  };

  const isInWishlist = (productId: string, size?: string, color?: string) => {
    return items.some(item => 
      item.productId === productId && 
      item.size === size && 
      item.color === color
    );
  };

  useEffect(() => {
    fetchWishlist();
  }, [session]);

  return {
    items,
    loading,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    refetch: fetchWishlist,
  };
}
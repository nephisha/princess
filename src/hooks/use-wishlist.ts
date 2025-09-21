'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useCartStore } from '@/lib/store';
import { useToast } from '@/contexts/toast-context';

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
    originalPrice?: number;
    images: string[];
    category: string;
    sizes?: string[];
    colors?: string[];
  };
}

export interface Wishlist {
  id: string;
  name: string;
  isDefault: boolean;
  isPublic: boolean;
  items: WishlistItem[];
  createdAt: string;
  updatedAt: string;
}

export function useWishlist() {
  const { data: session } = useSession();
  const [wishlists, setWishlists] = useState<Wishlist[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const addToCart = useCartStore((state) => state.addItem);
  const { showToast } = useToast();

  const fetchWishlists = async () => {
    if (!session) return;

    try {
      setLoading(true);
      const response = await fetch('/api/wishlist?includeItems=true');
      if (response.ok) {
        const data = await response.json();
        setWishlists(data.wishlists || []);
      }
    } catch (error) {
      console.error('Error fetching wishlists:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get default wishlist items for backward compatibility
  const items = wishlists.find(w => w.isDefault)?.items || [];

  const addToWishlist = async (product: any, size?: string, color?: string, wishlistId?: string) => {
    if (!session) {
      showToast('Please sign in to add items to your wishlist', 'info');
      return false;
    }

    try {
      const endpoint = wishlistId
        ? `/api/wishlist/${wishlistId}/items`
        : '/api/wishlist/default/items';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: product.id,
          size,
          color,
        }),
      });

      if (response.ok) {
        await fetchWishlists(); // Refresh all wishlists
        showToast(`Added ${product.name} to your wishlist! 💖`, 'success');
        return true;
      } else {
        const error = await response.json();
        console.error('Error adding to wishlist:', error);
        showToast('Failed to add to wishlist. Please try again.', 'error');
        return false;
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      showToast('Failed to add to wishlist. Please try again.', 'error');
      return false;
    }
  };

  const removeFromWishlist = async (productId: string, size?: string, color?: string, wishlistId?: string) => {
    if (!session) return false;

    try {
      const endpoint = wishlistId
        ? `/api/wishlist/${wishlistId}/items`
        : '/api/wishlist/default/items';

      const response = await fetch(endpoint, {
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
        await fetchWishlists(); // Refresh all wishlists
        showToast('Removed from wishlist! 💔', 'info');
        return true;
      } else {
        const error = await response.json();
        console.error('Error removing from wishlist:', error);
        showToast('Failed to remove from wishlist. Please try again.', 'error');
        return false;
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      showToast('Failed to remove from wishlist. Please try again.', 'error');
      return false;
    }
  };

  const isInWishlist = (productId: string, size?: string, color?: string, wishlistId?: string) => {
    const targetWishlist = wishlistId
      ? wishlists.find(w => w.id === wishlistId)
      : wishlists.find(w => w.isDefault);

    if (!targetWishlist) return false;

    return targetWishlist.items.some(item => {
      // If no size/color specified, check if product exists regardless of size/color
      if (!size && !color) {
        return item.productId === productId;
      }
      // Otherwise check for exact match
      return item.productId === productId &&
        item.size === size &&
        item.color === color;
    });
  };

  // Create new wishlist
  const createWishlist = async (name: string, isPublic: boolean = false) => {
    if (!session) return false;

    try {
      const response = await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          isPublic,
          isDefault: false,
        }),
      });

      if (response.ok) {
        await fetchWishlists();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error creating wishlist:', error);
      return false;
    }
  };

  // Update wishlist
  const updateWishlist = async (wishlistId: string, updates: { name?: string; isPublic?: boolean }) => {
    if (!session) return false;

    try {
      const response = await fetch(`/api/wishlist/${wishlistId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        await fetchWishlists();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating wishlist:', error);
      return false;
    }
  };

  // Delete wishlist
  const deleteWishlist = async (wishlistId: string) => {
    if (!session) return false;

    try {
      const response = await fetch(`/api/wishlist/${wishlistId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchWishlists();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting wishlist:', error);
      return false;
    }
  };

  // Move item between wishlists
  const moveItemToWishlist = async (itemId: string, fromWishlistId: string, toWishlistId: string) => {
    if (!session) return false;

    try {
      const response = await fetch('/api/wishlist/move-item', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId,
          fromWishlistId,
          toWishlistId,
        }),
      });

      if (response.ok) {
        await fetchWishlists();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error moving item:', error);
      return false;
    }
  };

  // Add item to cart with size/color retention
  const addItemToCart = async (item: WishlistItem) => {
    try {
      const success = await addToCart(item.product, item.size, item.color);
      if (success) {
        showToast(`Added ${item.product.name} to cart! 🛒`, 'success');
      } else {
        showToast('Failed to add item to cart. Please check size/color availability.', 'error');
      }
      return success;
    } catch (error) {
      console.error('Error adding to cart:', error);
      showToast('Failed to add item to cart.', 'error');
      return false;
    }
  };

  // Bulk add selected items to cart
  const addSelectedToCart = async (wishlistId?: string) => {
    if (selectedItems.size === 0) return false;

    const targetWishlist = wishlistId
      ? wishlists.find(w => w.id === wishlistId)
      : wishlists.find(w => w.isDefault);

    if (!targetWishlist) return false;

    const itemsToAdd = targetWishlist.items.filter(item => selectedItems.has(item.id));
    let successCount = 0;

    for (const item of itemsToAdd) {
      const success = await addToCart(item.product, item.size, item.color);
      if (success) successCount++;
    }

    if (successCount > 0) {
      showToast(`Added ${successCount} item${successCount !== 1 ? 's' : ''} to cart! 🛒`, 'success');
      setSelectedItems(new Set()); // Clear selection
    }

    return successCount === itemsToAdd.length;
  };

  // Bulk remove selected items
  const removeSelectedItems = async (wishlistId?: string) => {
    if (selectedItems.size === 0) return false;

    const targetWishlist = wishlistId
      ? wishlists.find(w => w.id === wishlistId)
      : wishlists.find(w => w.isDefault);

    if (!targetWishlist) return false;

    const itemsToRemove = targetWishlist.items.filter(item => selectedItems.has(item.id));
    let successCount = 0;

    for (const item of itemsToRemove) {
      const success = await removeFromWishlist(item.productId, item.size, item.color, targetWishlist.id);
      if (success) successCount++;
    }

    if (successCount > 0) {
      setSelectedItems(new Set()); // Clear selection
    }

    return successCount === itemsToRemove.length;
  };

  // Toggle item selection
  const toggleItemSelection = (itemId: string) => {
    const newSelection = new Set(selectedItems);
    if (newSelection.has(itemId)) {
      newSelection.delete(itemId);
    } else {
      newSelection.add(itemId);
    }
    setSelectedItems(newSelection);
  };

  // Select all items in a wishlist
  const selectAllItems = (wishlistId?: string) => {
    const targetWishlist = wishlistId
      ? wishlists.find(w => w.id === wishlistId)
      : wishlists.find(w => w.isDefault);

    if (!targetWishlist) return;

    const allItemIds = new Set(targetWishlist.items.map(item => item.id));
    setSelectedItems(allItemIds);
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedItems(new Set());
  };

  // Share wishlist
  const shareWishlist = async (wishlistId: string) => {
    try {
      const response = await fetch(`/api/wishlist/${wishlistId}/share`, {
        method: 'POST',
      });

      if (response.ok) {
        const data = await response.json();
        return data.shareUrl;
      }
      return null;
    } catch (error) {
      console.error('Error sharing wishlist:', error);
      return null;
    }
  };

  // Check for price drops
  const checkPriceDrops = async () => {
    if (!session) return [];

    try {
      const response = await fetch('/api/wishlist/price-drops');
      if (response.ok) {
        const data = await response.json();
        return data.priceDrops || [];
      }
      return [];
    } catch (error) {
      console.error('Error checking price drops:', error);
      return [];
    }
  };

  useEffect(() => {
    fetchWishlists();
  }, [session]);

  return {
    // Legacy support
    items,
    loading,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    refetch: fetchWishlists,

    // Enhanced functionality
    wishlists,
    selectedItems,
    createWishlist,
    updateWishlist,
    deleteWishlist,
    moveItemToWishlist,
    addItemToCart,
    addSelectedToCart,
    removeSelectedItems,
    toggleItemSelection,
    selectAllItems,
    clearSelection,
    shareWishlist,
    checkPriceDrops,
  };
}
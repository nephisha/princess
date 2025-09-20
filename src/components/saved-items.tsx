'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
  category: string;
}

interface SavedItem {
  id: string;
  productId: string;
  size?: string;
  color?: string;
  quantity: number;
  savedAt: string;
  product: Product;
}

interface SavedItemsProps {
  sessionId?: string;
  className?: string;
}

export function SavedItems({ sessionId, className = '' }: SavedItemsProps) {
  const { data: session } = useSession();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedItems();
  }, [session, sessionId]);

  const fetchSavedItems = async () => {
    try {
      const params = new URLSearchParams();
      if (!session?.user?.id && sessionId) {
        params.append('sessionId', sessionId);
      }

      const response = await fetch(`/api/customers/saved-items?${params}`);
      
      if (response.ok) {
        const data = await response.json();
        setItems(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching saved items:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      const response = await fetch(`/api/customers/saved-items?itemId=${itemId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setItems(items.filter(item => item.id !== itemId));
      }
    } catch (error) {
      console.error('Error removing saved item:', error);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    try {
      const response = await fetch(`/api/customers/saved-items/${itemId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity }),
      });

      if (response.ok) {
        setItems(items.map(item => 
          item.id === itemId ? { ...item, quantity } : item
        ));
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const moveToCart = async (itemId: string) => {
    try {
      const response = await fetch(`/api/customers/saved-items/${itemId}`, {
        method: 'POST',
      });

      if (response.ok) {
        // Remove from saved items after moving to cart
        setItems(items.filter(item => item.id !== itemId));
        // You would integrate with your cart system here
        alert('Item moved to cart!');
      }
    } catch (error) {
      console.error('Error moving to cart:', error);
    }
  };

  if (loading) {
    return (
      <div className={`${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex space-x-4">
                <div className="bg-gray-200 rounded-lg h-24 w-24"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={`${className}`}>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Saved for Later</h2>
        <p className="text-gray-500">No saved items yet.</p>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Saved for Later ({items.length})
      </h2>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex space-x-4 p-4 border border-gray-200 rounded-lg">
            <Link href={`/products/${item.product.id}`} className="flex-shrink-0">
              <Image
                src={item.product.images[0] || '/placeholder-product.jpg'}
                alt={item.product.name}
                width={96}
                height={96}
                className="h-24 w-24 object-cover object-center rounded-lg"
              />
            </Link>

            <div className="flex-1 min-w-0">
              <Link href={`/products/${item.product.id}`}>
                <h3 className="text-sm font-medium text-gray-900 hover:text-gray-700">
                  {item.product.name}
                </h3>
              </Link>
              
              <p className="text-sm text-gray-500 mt-1">${item.product.price}</p>
              
              {(item.size || item.color) && (
                <div className="flex space-x-4 mt-1 text-sm text-gray-500">
                  {item.size && <span>Size: {item.size}</span>}
                  {item.color && <span>Color: {item.color}</span>}
                </div>
              )}

              <div className="flex items-center space-x-2 mt-2">
                <label htmlFor={`quantity-${item.id}`} className="text-sm text-gray-700">
                  Qty:
                </label>
                <select
                  id={`quantity-${item.id}`}
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                  className="text-sm border border-gray-300 rounded px-2 py-1"
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col space-y-2">
              <button
                onClick={() => moveToCart(item.id)}
                className="text-sm bg-black text-white px-4 py-2 rounded hover:bg-gray-800"
              >
                Move to Cart
              </button>
              <button
                onClick={() => removeItem(item.id)}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Hook to save items for later
export function useSaveForLater() {
  const { data: session } = useSession();

  const saveItem = async (
    productId: string,
    options: {
      size?: string;
      color?: string;
      quantity?: number;
      sessionId?: string;
    } = {}
  ) => {
    try {
      const response = await fetch('/api/customers/saved-items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId,
          size: options.size,
          color: options.color,
          quantity: options.quantity || 1,
          sessionId: !session?.user?.id ? options.sessionId : undefined,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.data;
      } else {
        throw new Error('Failed to save item');
      }
    } catch (error) {
      console.error('Error saving item:', error);
      throw error;
    }
  };

  const checkIfSaved = async (
    productId: string,
    options: {
      size?: string;
      color?: string;
      sessionId?: string;
    } = {}
  ) => {
    try {
      const params = new URLSearchParams();
      if (!session?.user?.id && options.sessionId) {
        params.append('sessionId', options.sessionId);
      }

      const response = await fetch(`/api/customers/saved-items?${params}`);
      
      if (response.ok) {
        const data = await response.json();
        const items = data.data || [];
        
        return items.some((item: SavedItem) => 
          item.productId === productId &&
          item.size === (options.size || null) &&
          item.color === (options.color || null)
        );
      }
      
      return false;
    } catch (error) {
      console.error('Error checking saved status:', error);
      return false;
    }
  };

  return { saveItem, checkIfSaved };
}
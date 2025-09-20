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

interface RecentlyViewedItem {
  id: string;
  productId: string;
  viewedAt: string;
  product: Product;
}

interface RecentlyViewedProps {
  sessionId?: string;
  limit?: number;
  className?: string;
}

export function RecentlyViewed({ sessionId, limit = 6, className = '' }: RecentlyViewedProps) {
  const { data: session } = useSession();
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentlyViewed();
  }, [session, sessionId]);

  const fetchRecentlyViewed = async () => {
    try {
      const params = new URLSearchParams();
      params.append('limit', limit.toString());
      
      if (!session?.user?.id && sessionId) {
        params.append('sessionId', sessionId);
      }

      const response = await fetch(`/api/customers/recently-viewed?${params}`);
      
      if (response.ok) {
        const data = await response.json();
        setItems(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching recently viewed:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearRecentlyViewed = async () => {
    try {
      const params = new URLSearchParams();
      if (!session?.user?.id && sessionId) {
        params.append('sessionId', sessionId);
      }

      const response = await fetch(`/api/customers/recently-viewed?${params}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setItems([]);
      }
    } catch (error) {
      console.error('Error clearing recently viewed:', error);
    }
  };

  const removeItem = async (productId: string) => {
    try {
      const params = new URLSearchParams();
      params.append('productId', productId);
      
      if (!session?.user?.id && sessionId) {
        params.append('sessionId', sessionId);
      }

      const response = await fetch(`/api/customers/recently-viewed?${params}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setItems(items.filter(item => item.productId !== productId));
      }
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  if (loading) {
    return (
      <div className={`${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array.from({ length: limit }).map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-lg h-48"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className={`${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Recently Viewed</h2>
        <button
          onClick={clearRecentlyViewed}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {items.map((item) => (
          <div key={item.id} className="group relative">
            <Link href={`/products/${item.product.id}`} className="block">
              <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
                <Image
                  src={item.product.images[0] || '/placeholder-product.jpg'}
                  alt={item.product.name}
                  width={200}
                  height={200}
                  className="h-full w-full object-cover object-center group-hover:opacity-75"
                />
              </div>
              <div className="mt-2">
                <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
                  {item.product.name}
                </h3>
                <p className="text-sm text-gray-500">${item.product.price}</p>
              </div>
            </Link>
            
            <button
              onClick={() => removeItem(item.productId)}
              className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              title="Remove from recently viewed"
            >
              <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// Hook to track product views
export function useTrackProductView() {
  const { data: session } = useSession();

  const trackView = async (productId: string, sessionId?: string) => {
    try {
      await fetch('/api/customers/recently-viewed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId,
          sessionId: !session?.user?.id ? sessionId : undefined,
        }),
      });
    } catch (error) {
      console.error('Error tracking product view:', error);
    }
  };

  return { trackView };
}
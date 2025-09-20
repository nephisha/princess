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
  featured: boolean;
}

interface ProductRecommendationsProps {
  type: 'personalized' | 'related' | 'trending' | 'product-page';
  productId?: string;
  sessionId?: string;
  limit?: number;
  excludeProductIds?: string[];
  title?: string;
  className?: string;
}

export function ProductRecommendations({
  type,
  productId,
  sessionId,
  limit = 8,
  excludeProductIds = [],
  title,
  className = '',
}: ProductRecommendationsProps) {
  const { data: session } = useSession();
  const [recommendations, setRecommendations] = useState<Product[] | any>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, [type, productId, session, sessionId]);

  const fetchRecommendations = async () => {
    try {
      const params = new URLSearchParams({
        type,
        limit: limit.toString(),
      });

      if (productId) {
        params.append('productId', productId);
      }

      if (excludeProductIds.length > 0) {
        params.append('exclude', excludeProductIds.join(','));
      }

      if (!session?.user?.id && sessionId) {
        params.append('sessionId', sessionId);
      }

      const response = await fetch(`/api/recommendations?${params}`);
      
      if (response.ok) {
        const data = await response.json();
        
        if (type === 'product-page') {
          setRecommendations(data.data);
        } else {
          setRecommendations(data.data || []);
        }
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDefaultTitle = () => {
    switch (type) {
      case 'personalized':
        return session?.user?.id ? 'Recommended for You' : 'You Might Like';
      case 'related':
        return 'Customers Also Bought';
      case 'trending':
        return 'Trending Now';
      case 'product-page':
        return '';
      default:
        return 'Recommended Products';
    }
  };

  const renderProductGrid = (products: Product[], gridTitle?: string) => {
    if (!products || products.length === 0) return null;

    return (
      <div className="mb-8">
        {gridTitle && (
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{gridTitle}</h3>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className={`${className}`}>
        <div className="animate-pulse">
          {title && <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: limit }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="bg-gray-200 rounded-lg aspect-square"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === 'product-page') {
    const { relatedProducts = [], personalizedRecommendations = [] } = recommendations;
    
    if (relatedProducts.length === 0 && personalizedRecommendations.length === 0) {
      return null;
    }

    return (
      <div className={`${className}`}>
        {renderProductGrid(relatedProducts, 'Customers Also Bought')}
        {renderProductGrid(personalizedRecommendations, 
          session?.user?.id ? 'Recommended for You' : 'You Might Also Like'
        )}
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  return (
    <div className={`${className}`}>
      {(title || getDefaultTitle()) && (
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          {title || getDefaultTitle()}
        </h2>
      )}
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {recommendations.map((product: Product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/products/${product.id}`} className="group">
      <div className="aspect-square overflow-hidden rounded-lg bg-gray-100 mb-3">
        <Image
          src={product.images[0] || '/placeholder-product.jpg'}
          alt={product.name}
          width={300}
          height={300}
          className="h-full w-full object-cover object-center group-hover:opacity-75 transition-opacity"
        />
      </div>
      
      <div>
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
          {product.name}
        </h3>
        <p className="text-sm text-gray-500">${product.price}</p>
        {product.featured && (
          <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded mt-1">
            Featured
          </span>
        )}
      </div>
    </Link>
  );
}

// Specialized components for different use cases
export function PersonalizedRecommendations(props: Omit<ProductRecommendationsProps, 'type'>) {
  return <ProductRecommendations {...props} type="personalized" />;
}

export function RelatedProducts(props: Omit<ProductRecommendationsProps, 'type'>) {
  return <ProductRecommendations {...props} type="related" />;
}

export function TrendingProducts(props: Omit<ProductRecommendationsProps, 'type'>) {
  return <ProductRecommendations {...props} type="trending" />;
}

export function ProductPageRecommendations(props: Omit<ProductRecommendationsProps, 'type'>) {
  return <ProductRecommendations {...props} type="product-page" />;
}
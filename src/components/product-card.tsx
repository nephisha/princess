'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Star, ShoppingCart, Heart } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCartStore } from '@/lib/store'
import { formatPrice, cn } from '@/lib/utils'
import { QuickViewModal } from './quick-view-modal'
import { Product } from '@/types/database'
import { useWishlist } from '@/hooks/use-wishlist'
import { useToast } from '@/contexts/toast-context'

interface ProductCardProps {
  product: any // Enhanced product structure from API
  className?: string
  isLoading?: boolean
}

// Loading skeleton component
function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(
      "group relative bg-white/95 backdrop-blur-sm rounded-3xl shadow-lg border-3 border-princess-pink/20 overflow-hidden animate-pulse",
      className
    )}>
      {/* Image skeleton */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-200 to-gray-300">
        <div className="absolute inset-0 bg-gray-300"></div>
      </div>

      {/* Content skeleton */}
      <div className="p-6 space-y-4">
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded w-3/4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="h-3 bg-gray-200 rounded w-full"></div>
        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
        <div className="flex items-center space-x-2">
          <div className="h-4 bg-gray-300 rounded w-16"></div>
          <div className="h-3 bg-gray-200 rounded w-20"></div>
        </div>
        <div className="flex items-center justify-between">
          <div className="h-6 bg-gray-300 rounded w-20"></div>
          <div className="h-4 bg-gray-200 rounded w-16"></div>
        </div>
        <div className="h-10 bg-gray-300 rounded-full w-full"></div>
      </div>
    </div>
  )
}

// Helper function to get color codes for swatches
const getColorCode = (color: string) => {
  const colorMap: { [key: string]: string } = {
    'Princess Pink': '#ff6b9d',
    'Rose Gold': '#e8b4b8',
    'Lavender': '#dda0dd',
    'Rainbow': 'linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #feca57, #ff9ff3)',
    'Pastel Rainbow': 'linear-gradient(45deg, #ffb3ba, #bae1ff, #baffc9, #ffffba, #ffdfba)',
    'Silver Unicorn': '#c0c0c0',
    'Garden Green': '#48dbfb',
    'Butterfly Blue': '#4834d4',
    'Flower Pink': '#ff6b9d',
    'Ocean Blue': '#0984e3',
    'Seafoam Green': '#00b894',
    'Pearl White': '#f8f9fa',
    'Royal Purple': '#6c5ce7',
    'Midnight Blue': '#2d3436',
    'Champagne Gold': '#fdcb6e',
    'Sunshine Yellow': '#feca57',
    'Sunflower Orange': '#e17055',
  }
  return colorMap[color] || '#ddd'
}

export function ProductCard({ product, className, isLoading: externalLoading = false }: ProductCardProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [showQuickView, setShowQuickView] = useState(false)
  const [selectedSize, setSelectedSize] = useState('')
  const { addItem } = useCartStore()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
  const { showToast } = useToast()

  // Show skeleton if loading
  if (externalLoading) {
    return <ProductCardSkeleton className={className} />
  }

  const isWishlisted = isInWishlist(product.id, selectedSize)

  // Get inventory status
  const inventoryStatus = product.inventory?.status || 'out_of_stock'
  const totalQuantity = product.inventory?.totalQuantity || 0
  const availableSizes = product.inventory?.availableSizes || []

  // Get inventory status display
  const getInventoryDisplay = () => {
    switch (inventoryStatus) {
      case 'in_stock':
        return { text: '✅ In Stock', color: 'text-mint-green' }
      case 'low_stock':
        return { text: '⚠️ Low Stock', color: 'text-sunshine-yellow' }
      case 'out_of_stock':
        return { text: '❌ Out of Stock', color: 'text-red-500' }
      default:
        return { text: '❓ Unknown', color: 'text-gray-500' }
    }
  }

  const inventoryDisplay = getInventoryDisplay()

  const handleAddToCart = async () => {
    if (!selectedSize && product.sizes && product.sizes.length > 0) {
      showToast('Please select a size before adding to cart! 👗', 'info')
      return
    }

    setIsLoading(true)

    try {
      const success = await addItem(product, selectedSize)

      if (success) {
        // Show success message
        showToast(`Added ${product.name}${selectedSize ? ` (Size ${selectedSize})` : ''} to your magic cart! ✨`, 'success')
      } else {
        // Show error message based on inventory status
        if (inventoryStatus === 'out_of_stock') {
          showToast('Sorry, this item is out of stock! 😢', 'error')
        } else if (!selectedSize && product.sizes && product.sizes.length > 0) {
          showToast('Please select a size first! 👗', 'info')
        } else {
          showToast('Unable to add item to cart. Please try again! 🛍️', 'error')
        }
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
      showToast('Something went wrong. Please try again! 😅', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={cn(
          "h-4 w-4",
          i < Math.floor(rating)
            ? "fill-sunshine-yellow text-sunshine-yellow"
            : "text-gray-300"
        )}
      />
    ))
  }

  return (
    <motion.div
      className={cn(
        "group relative bg-white/95 backdrop-blur-sm rounded-3xl shadow-lg border-3 border-princess-pink/20 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:border-princess-pink/40",
        className
      )}
      whileHover={{ y: -8 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50">
        <Image
          src={product.images?.[0] || '/api/placeholder/400/400'}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {/* Magical Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-princess-pink/10 via-transparent to-fairy-purple/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        {/* Wishlist Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm hover:bg-white transition-all duration-300 transform hover:scale-110 border-2 border-princess-pink/30 rounded-full"
          onClick={() => {
            if (isWishlisted) {
              removeFromWishlist(product.id, selectedSize)
            } else {
              addToWishlist(product, selectedSize)
            }
          }}
        >
          <span className="text-lg">{isWishlisted ? '💖' : '🤍'}</span>
        </Button>

        {/* Featured Badge */}
        {product.featured && (
          <Badge className="absolute top-3 left-3 bg-gradient-to-r from-princess-pink to-fairy-purple text-white px-3 py-2 rounded-full text-sm font-playful font-bold flex items-center space-x-1">
            <span>✨</span>
            <span>Featured</span>
            <span>✨</span>
          </Badge>
        )}

        {/* Age Range Badge */}
        <div className="absolute bottom-3 left-3 bg-gradient-to-r from-sunshine-yellow to-peach text-fairy-purple px-3 py-1 rounded-full text-xs font-playful font-bold border-2 border-white/50">
          👶 {product.ageRange}
        </div>

        {/* Quick View Button */}
        <button
          onClick={() => setShowQuickView(true)}
          className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm text-fairy-purple px-3 py-1 rounded-full text-xs font-playful font-bold hover:bg-princess-pink hover:text-white transition-all duration-300 transform hover:scale-105"
        >
          👀 Quick View
        </button>

        {/* Stock Status Overlay */}
        {inventoryStatus === 'out_of_stock' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Badge variant="destructive" className="font-playful text-white">
              Out of Stock
            </Badge>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-6 space-y-4">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-2xl animate-float">{product.emoji}</span>
            <h3 className="font-playful font-bold text-fairy-purple text-lg line-clamp-2 group-hover:text-princess-pink transition-colors duration-300">
              {product.name}
            </h3>
          </div>
          <p className="text-sm text-fairy-purple font-cute font-medium">{product.category}</p>
        </div>

        {/* Description */}
        <p className="text-sm text-fairy-purple font-cute line-clamp-2">{product.description}</p>

        {/* Rating */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            {renderStars(product.rating || 4.5)}
          </div>
          <span className="text-sm text-fairy-purple font-cute font-medium">
            {product.rating || 4.5} ⭐ ({product.reviews || 50} happy parents!)
          </span>
        </div>

        {/* Colors with enhanced swatches */}
        {product.colors && (
          <div className="flex items-center space-x-2">
            <span className="text-sm font-playful font-medium text-fairy-purple">Colors:</span>
            <div className="flex space-x-1">
              {product.colors.slice(0, 3).map((color: string, index: number) => (
                <div
                  key={index}
                  className="w-5 h-5 rounded-full border-3 border-white shadow-lg hover:scale-125 transition-transform duration-200 cursor-pointer"
                  style={{ background: getColorCode(color) }}
                  title={color}
                />
              ))}
              {product.colors.length > 3 && (
                <span className="text-xs text-fairy-purple font-cute">+{product.colors.length - 3} more</span>
              )}
            </div>
          </div>
        )}

        {/* Price with savings indicator */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-playful font-bold text-princess-pink">
              {product.formattedPrice || `₹${product.price}`}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-gray-400 line-through ml-2">₹{product.originalPrice}</span>
            )}
          </div>
          <div className="text-right">
            <span className="text-xs text-mint-green font-cute font-bold">Free shipping! 🚚</span>
            <div className={`text-xs font-cute ${inventoryDisplay.color}`}>
              {inventoryDisplay.text}
            </div>
            {inventoryStatus === 'low_stock' && (
              <div className="text-xs text-gray-500 font-cute">
                Only {totalQuantity} left!
              </div>
            )}
          </div>
        </div>

        {/* Size Selection */}
        <div className="flex items-center space-x-2">
          <span className="text-sm font-playful font-medium text-fairy-purple">Size:</span>
          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            className="bg-white border-2 border-princess-pink/30 rounded-lg px-2 py-1 text-sm font-cute text-fairy-purple focus:border-princess-pink focus:outline-none"
            disabled={inventoryStatus === 'out_of_stock'}
          >
            <option value="">Select Size</option>
            {product.sizes?.map((size: string) => {
              const isAvailable = availableSizes.includes(size)
              return (
                <option
                  key={size}
                  value={size}
                  disabled={!isAvailable}
                >
                  {size} ({size.includes('T') ? size.replace('T', ' years') : size + ' years'})
                  {!isAvailable ? ' - Out of Stock' : ''}
                </option>
              )
            })}
          </select>
        </div>

        {/* Add to Cart Button */}
        <Button
          onClick={handleAddToCart}
          disabled={isLoading || inventoryStatus === 'out_of_stock' || !selectedSize}
          className="w-full bg-gradient-to-r from-princess-pink to-fairy-purple text-white py-4 rounded-full font-playful font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isLoading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Adding Magic...</span>
            </div>
          ) : inventoryStatus === 'out_of_stock' ? (
            <>
              <span className="text-xl">😢</span>
              <span>Out of Stock</span>
            </>
          ) : !selectedSize ? (
            <>
              <span className="text-xl">👗</span>
              <span>Select Size First</span>
            </>
          ) : (
            <>
              <span className="text-xl">🛍️</span>
              <span>Add to Magic Cart</span>
              <span className="text-xl">✨</span>
            </>
          )}
        </Button>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={product}
        isOpen={showQuickView}
        onClose={() => setShowQuickView(false)}
      />
    </motion.div>
  )
}
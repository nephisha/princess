'use client'

import { Fragment, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { X, Star, ShoppingCart, Heart } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Product } from '@/types/database'
import { useCartStore } from '@/lib/store'
import { formatPrice } from '@/lib/utils'

interface QuickViewModalProps {
  product: Product | null
  isOpen: boolean
  onClose: () => void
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
    'Forest Green': '#00b894',
    'Autumn Gold': '#fdcb6e',
    'Fairy Pink': '#ff6b9d',
    'Emerald Green': '#00b894',
  }
  return colorMap[color] || '#ddd'
}

export function QuickViewModal({ product, isOpen, onClose }: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { addItem } = useCartStore()

  if (!product) return null

  const handleAddToCart = async () => {
    if (!selectedSize) {
      alert('Please select a size first! 📏')
      return
    }

    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 800))
    
    addItem(product, selectedSize, selectedColor || product.colors[0])
    setIsLoading(false)
    
    // Show success message
    alert(`${product.emoji} ${product.name} added to your magic cart! 🎉`)
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating)
            ? "fill-sunshine-yellow text-sunshine-yellow"
            : "text-gray-300"
        }`}
      />
    ))
  }

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gradient-to-br from-princess-pink/20 via-fairy-purple/20 to-magic-blue/20 backdrop-blur-sm transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-3xl bg-white/95 backdrop-blur-sm border-4 border-princess-pink/30 px-4 pb-4 pt-5 text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-4xl sm:p-6">
                {/* Close Button */}
                <div className="absolute right-4 top-4 z-10">
                  <Button
                    variant="ghost"
                    onClick={onClose}
                    className="rounded-full bg-white/80 hover:bg-white border-2 border-princess-pink/30 p-2"
                  >
                    <X className="h-6 w-6 text-fairy-purple" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Product Images */}
                  <div className="space-y-4">
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-pink-50 to-purple-50">
                      <Image
                        src={product.images[selectedImageIndex]}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                      
                      {/* Featured Badge */}
                      {product.featured && (
                        <Badge className="absolute top-3 left-3 bg-gradient-to-r from-princess-pink to-fairy-purple text-white px-3 py-2 rounded-full text-sm font-playful font-bold">
                          ✨ Featured ✨
                        </Badge>
                      )}

                      {/* Wishlist Button */}
                      <Button
                        variant="ghost"
                        onClick={() => setIsWishlisted(!isWishlisted)}
                        className="absolute top-3 right-3 bg-white/90 hover:bg-white rounded-full p-2 border-2 border-princess-pink/30"
                      >
                        <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-fairy-purple'}`} />
                      </Button>
                    </div>

                    {/* Image Thumbnails */}
                    {product.images.length > 1 && (
                      <div className="flex space-x-2">
                        {product.images.map((image, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedImageIndex(index)}
                            className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                              selectedImageIndex === index 
                                ? 'border-princess-pink shadow-lg' 
                                : 'border-gray-200 hover:border-princess-pink/50'
                            }`}
                          >
                            <Image
                              src={image}
                              alt={`${product.name} ${index + 1}`}
                              fill
                              className="object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="text-3xl animate-bounce-slow">{product.emoji}</span>
                        <Dialog.Title className="text-2xl font-playful font-bold text-fairy-purple">
                          {product.name}
                        </Dialog.Title>
                      </div>
                      <p className="text-princess-pink font-cute font-medium">{product.category}</p>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1">
                        {renderStars(product.rating || 0)}
                      </div>
                      <span className="text-sm text-fairy-purple font-cute font-medium">
                        {product.rating} ⭐ ({product.reviews} happy parents!)
                      </span>
                    </div>

                    {/* Price */}
                    <div className="flex items-center space-x-4">
                      <span className="text-3xl font-playful font-bold text-princess-pink">
                        ${product.price}
                      </span>
                      {product.originalPrice && (
                        <span className="text-lg text-gray-400 line-through">
                          ${product.originalPrice}
                        </span>
                      )}
                      <Badge className="bg-mint-green/20 text-mint-green font-playful">
                        🚚 Free Shipping
                      </Badge>
                    </div>

                    {/* Description */}
                    <p className="text-fairy-purple font-cute">{product.description}</p>

                    {/* Age Range & Material */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-playful font-bold text-fairy-purple">Age Range:</span>
                        <p className="font-cute text-fairy-purple">👶 {product.ageRange}</p>
                      </div>
                      <div>
                        <span className="font-playful font-bold text-fairy-purple">Material:</span>
                        <p className="font-cute text-fairy-purple">✨ {product.material}</p>
                      </div>
                    </div>

                    {/* Colors */}
                    <div>
                      <span className="font-playful font-bold text-fairy-purple mb-3 block">Colors:</span>
                      <div className="flex flex-wrap gap-2">
                        {product.colors.map((color, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedColor(color)}
                            className={`flex items-center space-x-2 px-3 py-2 rounded-full border-2 transition-all ${
                              selectedColor === color
                                ? 'border-princess-pink bg-princess-pink/10'
                                : 'border-gray-200 hover:border-princess-pink/50'
                            }`}
                          >
                            <div
                              className="w-4 h-4 rounded-full border border-white shadow-sm"
                              style={{ background: getColorCode(color) }}
                            />
                            <span className="text-sm font-cute text-fairy-purple">{color}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Sizes */}
                    <div>
                      <span className="font-playful font-bold text-fairy-purple mb-3 block">Size:</span>
                      <div className="grid grid-cols-4 gap-2">
                        {product.sizes.map((size) => (
                          <button
                            key={size}
                            onClick={() => setSelectedSize(size)}
                            className={`py-2 px-3 rounded-lg border-2 font-cute font-medium transition-all ${
                              selectedSize === size
                                ? 'border-princess-pink bg-princess-pink text-white'
                                : 'border-gray-200 text-fairy-purple hover:border-princess-pink/50'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Add to Cart Button */}
                    <Button
                      onClick={handleAddToCart}
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-princess-pink to-fairy-purple text-white py-4 rounded-full font-playful font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                    >
                      {isLoading ? (
                        <div className="flex items-center justify-center space-x-2">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Adding Magic...</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center space-x-2">
                          <ShoppingCart className="h-5 w-5" />
                          <span>Add to Magic Cart</span>
                          <span className="text-xl">✨</span>
                        </div>
                      )}
                    </Button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  )
}
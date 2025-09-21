'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Filter, Grid, List, Search, AlertCircle, RefreshCw } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface ProductsState {
  products: any[]
  categories: string[]
  loading: boolean
  error: string | null
  total: number
  page: number
  hasMore: boolean
}

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [productsState, setProductsState] = useState<ProductsState>({
    products: [],
    categories: ['All'],
    loading: true,
    error: null,
    total: 0,
    page: 1,
    hasMore: false
  })

  // Fetch products from API
  const fetchProducts = async (category?: string, search?: string, page: number = 1) => {
    try {
      setProductsState(prev => ({ ...prev, loading: true, error: null }))

      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        includeInventory: 'true'
      })

      if (category && category !== 'All') {
        params.append('category', category)
      }

      if (search) {
        params.append('search', search)
      }

      const response = await fetch(`/api/products?${params}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch products')
      }

      if (data.success) {
        setProductsState(prev => ({
          ...prev,
          products: data.products || [],
          total: data.total || 0,
          page: data.page || 1,
          hasMore: data.hasMore || false,
          loading: false
        }))
      } else {
        throw new Error(data.message || 'Failed to fetch products')
      }
    } catch (error) {
      console.error('Error fetching products:', error)
      setProductsState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch products'
      }))
    }
  }

  // Fetch categories from API
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/products')
      const data = await response.json()

      if (data.success && data.products) {
        const uniqueCategories = ['All', ...new Set(data.products.map((p: any) => p.category))] as string[]
        setProductsState(prev => ({
          ...prev,
          categories: uniqueCategories
        }))
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  // Initial load
  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [])

  // Handle category change
  useEffect(() => {
    fetchProducts(selectedCategory, searchQuery)
  }, [selectedCategory])

  // Handle search with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchProducts(selectedCategory, searchQuery)
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  const handleRetry = () => {
    fetchProducts(selectedCategory, searchQuery)
  }

  const { products, categories, loading, error, total } = productsState

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 relative overflow-hidden">
      {/* Magical floating particles */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 text-2xl animate-float opacity-70">✨</div>
        <div className="absolute top-40 right-20 text-xl animate-bounce-slow opacity-60">🦄</div>
        <div className="absolute bottom-40 left-20 text-2xl animate-sparkle opacity-70">👑</div>
        <div className="absolute bottom-20 right-10 text-xl animate-float opacity-60">🌈</div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Header */}
        <motion.div
          className="mb-8 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl lg:text-6xl font-playful font-bold bg-gradient-to-r from-princess-pink via-fairy-purple to-magic-blue bg-clip-text text-transparent mb-4">
            ✨ All Magical Dresses ✨
          </h1>
          <p className="text-xl font-cute text-fairy-purple">
            Discover our complete collection of enchanting princess dresses! 👑
          </p>
        </motion.div>

        {/* Filters and Search */}
        <motion.div
          className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg border-2 border-princess-pink/20 p-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search magical dresses... 🔍"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-princess-pink/30 rounded-full focus:ring-2 focus:ring-princess-pink focus:border-princess-pink font-cute"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category)}
                  className={`whitespace-nowrap font-playful font-bold rounded-full transition-all duration-300 ${selectedCategory === category
                    ? 'bg-gradient-to-r from-princess-pink to-fairy-purple text-white shadow-lg'
                    : 'border-2 border-princess-pink/30 text-fairy-purple hover:bg-princess-pink/10'
                    }`}
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Results Count */}
        <motion.div
          className="mb-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {loading ? (
            <div className="text-fairy-purple font-cute text-lg">
              <span>✨ Loading magical dresses... ✨</span>
            </div>
          ) : error ? (
            <div className="text-red-500 font-cute text-lg">
              <span>😢 Oops! Something went wrong</span>
            </div>
          ) : (
            <div className="text-fairy-purple font-cute text-lg">
              <span>✨ Showing {products.length} of {total} magical dresses ✨</span>
              {selectedCategory !== 'All' && (
                <Badge className="ml-2 bg-gradient-to-r from-sunshine-yellow to-peach text-fairy-purple font-playful font-bold">
                  {selectedCategory}
                </Badge>
              )}
            </div>
          )}
        </motion.div>

        {/* Error State */}
        {error && (
          <motion.div
            className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-3xl border-2 border-red-200 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="text-6xl mb-4">😢</div>
            <h3 className="text-2xl font-playful font-bold text-red-600 mb-2">
              Oops! Something went wrong
            </h3>
            <p className="text-red-500 font-cute mb-6">
              {error}
            </p>
            <Button
              onClick={handleRetry}
              className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold rounded-full px-8 py-3 hover:shadow-lg transition-all duration-300"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && (
          <motion.div
            className={`grid gap-6 ${viewMode === 'grid'
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'grid-cols-1'
              }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {Array.from({ length: 8 }).map((_, index) => (
              <motion.div
                key={`skeleton-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ProductCard
                  product={{}}
                  isLoading={true}
                  className={viewMode === 'list' ? 'flex flex-row' : ''}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Products Grid */}
        {!loading && !error && (
          <motion.div
            className={`grid gap-6 ${viewMode === 'grid'
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'grid-cols-1'
              }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ProductCard
                  product={product}
                  className={viewMode === 'list' ? 'flex flex-row' : ''}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* No Results */}
        {!loading && !error && products.length === 0 && (
          <motion.div
            className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-3xl border-2 border-princess-pink/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-playful font-bold text-fairy-purple mb-2">
              No magical dresses found! 😢
            </h3>
            <p className="text-fairy-purple font-cute mb-6">
              Try adjusting your search or explore different collections
            </p>
            <Button
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('All')
              }}
              className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold rounded-full px-8 py-3 hover:shadow-lg transition-all duration-300"
            >
              <span className="mr-2">✨</span>
              Show All Dresses
              <span className="ml-2">👗</span>
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  )
}
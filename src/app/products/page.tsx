'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Filter, Grid, List, Search } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { sampleProducts, categories } from '@/lib/data'

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const filteredProducts = sampleProducts.filter(product => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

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
          <div className="text-fairy-purple font-cute text-lg">
            <span>✨ Showing {filteredProducts.length} of {sampleProducts.length} magical dresses ✨</span>
            {selectedCategory !== 'All Collections' && (
              <Badge className="ml-2 bg-gradient-to-r from-sunshine-yellow to-peach text-fairy-purple font-playful font-bold">
                {selectedCategory}
              </Badge>
            )}
          </div>
        </motion.div>

        {/* Products Grid */}
        <motion.div
          className={`grid gap-6 ${viewMode === 'grid'
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            : 'grid-cols-1'
            }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {filteredProducts.map((product, index) => (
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

        {/* No Results */}
        {filteredProducts.length === 0 && (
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
                setSelectedCategory('All Collections')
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
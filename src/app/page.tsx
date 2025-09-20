'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { HeroSection } from '@/components/hero-section'
import { ProductCard } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { Product } from '@/types/database'
import { ArrowRight } from 'lucide-react'

// Magical floating particles component
const FloatingParticles = () => {
  const [isClient, setIsClient] = useState(false)
  const particles = ['✨', '⭐', '💫', '🌟', '💖', '🦄', '👑', '🎀', '🌈', '💎']
  
  // Stable positions and delays based on index to avoid hydration mismatch
  const getParticleStyle = (index: number) => {
    // Use index-based calculations for consistent server/client rendering
    const leftPosition = (index * 37 + 23) % 100 // Pseudo-random but consistent
    const delay = (index * 0.7 + 0.5) % 6
    const duration = 6 + (index * 0.3) % 4
    
    return {
      left: `${leftPosition}%`,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
    }
  }

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) {
    return null // Don't render on server to avoid hydration issues
  }
  
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {particles.map((particle, index) => (
        <div
          key={index}
          className="absolute text-2xl animate-particle-float opacity-70"
          style={getParticleStyle(index)}
        >
          {particle}
        </div>
      ))}
    </div>
  )
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products?featured=true')
        const data = await response.json()
        if (data.success) {
          setFeaturedProducts(data.products)
        }
      } catch (error) {
        console.error('Error fetching products:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  const features = [
    {
      emoji: '🛡️',
      title: 'Safe Materials',
      description: 'All dresses made with child-safe, non-toxic materials'
    },
    {
      emoji: '🚚',
      title: 'Free Shipping',
      description: 'Free shipping on all orders over $50'
    },
    {
      emoji: '💝',
      title: 'Easy Returns',
      description: '30-day hassle-free return policy'
    },
    {
      emoji: '👨‍👩‍👧',
      title: 'Parent Approved',
      description: 'Trusted by thousands of happy families'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 relative overflow-hidden">
      {/* Magical Floating Particles */}
      <FloatingParticles />
      
      {/* Static magical elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-10 left-10 text-2xl animate-float">✨</div>
        <div className="absolute top-20 right-20 text-xl animate-bounce-slow">🦄</div>
        <div className="absolute top-40 left-1/4 text-lg animate-sparkle">⭐</div>
        <div className="absolute top-60 right-1/3 text-2xl animate-float">🌈</div>
        <div className="absolute bottom-40 left-20 text-xl animate-bounce-slow">👑</div>
        <div className="absolute bottom-20 right-10 text-lg animate-sparkle">💖</div>
      </div>

      {/* Hero Section */}
      <div className="relative z-10">
        <HeroSection />
      </div>

      {/* Features Section */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-playful font-bold bg-gradient-to-r from-princess-pink via-fairy-purple to-magic-blue bg-clip-text text-transparent mb-4">
              👨‍👩‍👧 Why Parents Love Little Princess Boutique 👨‍👩‍👧
            </h2>
          </motion.div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  className="text-center group hover:scale-105 transition-transform duration-300"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="text-4xl mb-4 group-hover:animate-bounce-slow">
                    {feature.emoji}
                  </div>
                  <h3 className="text-lg font-playful font-bold text-fairy-purple mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm font-cute text-gray-600">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-20 relative z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-playful font-bold bg-gradient-to-r from-princess-pink via-fairy-purple to-magic-blue bg-clip-text text-transparent mb-4">
              ✨ Featured Magical Dresses ✨
            </h2>
            <p className="text-xl font-cute text-fairy-purple max-w-2xl mx-auto mb-6">
              Discover our enchanting collection of princess dresses that make every little girl feel like royalty! 👑
            </p>
            <div className="flex justify-center items-center space-x-4">
              <span className="text-2xl animate-bounce-slow">🦋</span>
              <span className="text-sunshine-yellow font-playful font-medium">Perfect for ages 2-8 years</span>
              <span className="text-2xl animate-bounce-slow">🌟</span>
            </div>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-200 animate-pulse rounded-lg h-96"></div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {featuredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg mb-4">No featured products available yet.</p>
              <p className="text-gray-500">Add products in the admin panel and mark them as featured!</p>
            </div>
          )}

          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Button 
              size="lg" 
              className="group bg-gradient-to-r from-princess-pink to-fairy-purple hover:from-fairy-purple hover:to-princess-pink text-white font-playful font-bold text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              <span className="mr-2">🛍️</span>
              View All Magical Dresses
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              <span className="ml-2">✨</span>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Customer Testimonials Section */}
      <section className="py-16 bg-white/50 backdrop-blur-sm relative z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl lg:text-3xl font-playful font-bold bg-gradient-to-r from-princess-pink via-fairy-purple to-magic-blue bg-clip-text text-transparent mb-4">
              💕 Happy Princess Parents 💕
            </h2>
            <p className="text-lg font-cute text-fairy-purple max-w-2xl mx-auto">
              See what parents are saying about our magical dresses! 👑
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah M.",
                text: "My daughter absolutely loves her princess dress! The quality is amazing and it's held up through countless tea parties. ✨",
                rating: 5,
                emoji: "👸"
              },
              {
                name: "Jennifer L.",
                text: "Fast shipping, beautiful packaging, and the dress is even more magical in person. My little one feels like true royalty! 👑",
                rating: 5,
                emoji: "🦄"
              },
              {
                name: "Maria R.",
                text: "Safe materials, comfortable fit, and the sparkles don't come off! Perfect for my 4-year-old princess. Highly recommend! 🌟",
                rating: 5,
                emoji: "✨"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 border-2 border-princess-pink/20 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="text-center mb-4">
                  <div className="text-4xl mb-2">{testimonial.emoji}</div>
                  <div className="flex justify-center space-x-1 mb-2">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <span key={i} className="text-yellow-400 text-lg">⭐</span>
                    ))}
                  </div>
                </div>
                <p className="text-fairy-purple font-cute text-center mb-4 italic">
                  "{testimonial.text}"
                </p>
                <p className="text-center font-playful font-bold text-princess-pink">
                  - {testimonial.name}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


    </div>
  )
}
'use client'

import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

export function HeroSection() {
  const router = useRouter()

  const handleShopNow = () => {
    router.push('/products')
  }

  const handleViewCollection = () => {
    router.push('/products')
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=1920&h=1080&fit=crop&crop=center')`,
        }}
      >
        {/* Dark overlay for better text contrast */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-purple-900/30 to-pink-900/40"></div>
      </div>

      {/* Magical floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-32 left-10 text-3xl animate-float opacity-80">✨</div>
        <div className="absolute top-40 right-20 text-2xl animate-bounce-slow opacity-70">🦄</div>
        <div className="absolute bottom-40 left-20 text-3xl animate-sparkle opacity-80">👑</div>
        <div className="absolute bottom-20 right-10 text-2xl animate-float opacity-70">🌈</div>
        <div className="absolute top-60 left-1/4 text-xl animate-bounce-slow opacity-60">⭐</div>
        <div className="absolute bottom-60 right-1/3 text-2xl animate-sparkle opacity-70">💖</div>
      </div>

      {/* Content - Centered and Full Width */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          className="space-y-8"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <div className="space-y-6">
            <motion.div
              className="inline-flex items-center space-x-2 bg-white/90 backdrop-blur-sm text-fairy-purple px-8 py-4 rounded-full text-lg font-playful font-bold border-2 border-white/50 shadow-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <span className="text-2xl">✨</span>
              <span>New Magical Collection Available</span>
              <span className="text-2xl">✨</span>
            </motion.div>
            
            <motion.h1
              className="text-5xl lg:text-8xl font-playful font-bold leading-tight text-white drop-shadow-2xl"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <span className="block text-3xl lg:text-5xl mb-4">Welcome to</span>
              <span className="block bg-gradient-to-r from-pink-300 via-purple-300 to-blue-300 bg-clip-text text-transparent animate-rainbow drop-shadow-lg">
                Little Princess Boutique
              </span>
              <div className="text-2xl lg:text-4xl mt-6 text-yellow-200 drop-shadow-lg">
                👑 Where Every Girl is Royalty! 👑
              </div>
            </motion.h1>
            
            <motion.p
              className="text-xl lg:text-2xl font-cute text-white max-w-4xl mx-auto drop-shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              Magical dresses that spark imagination and make every day feel like a fairy tale! 
              Perfect for ages 2-8 years. ✨🦄🌈
            </motion.p>
          </div>

          <motion.div
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Button 
              size="lg" 
              onClick={handleShopNow}
              className="group bg-gradient-to-r from-princess-pink to-fairy-purple hover:from-fairy-purple hover:to-princess-pink text-white font-playful font-bold text-xl px-12 py-6 rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 border-4 border-white/30"
            >
              <span className="mr-3 text-2xl">🛍️</span>
              Shop Magical Dresses
              <ArrowRight className="ml-3 h-6 w-6 transition-transform group-hover:translate-x-1" />
              <span className="ml-3 text-2xl">✨</span>
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              onClick={handleViewCollection}
              className="font-playful font-bold text-white border-4 border-white/80 hover:bg-white hover:text-fairy-purple rounded-full px-12 py-6 text-xl transition-all duration-300 backdrop-blur-sm bg-white/10"
            >
              <span className="mr-3 text-2xl">👗</span>
              View Collection
              <span className="ml-3 text-2xl">🌟</span>
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-12 mt-12 border-t-2 border-white/30 max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            <div className="text-center bg-white/20 backdrop-blur-sm rounded-2xl p-6 border-2 border-white/30">
              <div className="text-4xl font-playful font-bold text-yellow-200 drop-shadow-lg">5K+</div>
              <div className="text-lg font-cute text-white drop-shadow-md">Happy Little Princesses</div>
              <div className="text-3xl mt-2">👑</div>
            </div>
            <div className="text-center bg-white/20 backdrop-blur-sm rounded-2xl p-6 border-2 border-white/30">
              <div className="text-4xl font-playful font-bold text-yellow-200 drop-shadow-lg">50+</div>
              <div className="text-lg font-cute text-white drop-shadow-md">Magical Dresses</div>
              <div className="text-3xl mt-2">👗</div>
            </div>
            <div className="text-center bg-white/20 backdrop-blur-sm rounded-2xl p-6 border-2 border-white/30">
              <div className="text-4xl font-playful font-bold text-yellow-200 drop-shadow-lg">4.9</div>
              <div className="text-lg font-cute text-white drop-shadow-md">Parent Rating</div>
              <div className="text-3xl mt-2">⭐</div>
            </div>
          </motion.div>
        </motion.div>

      </div>
    </section>
  )
}
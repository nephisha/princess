'use client'

import { motion } from 'framer-motion'
import { ArrowLeft, Heart, Star, Crown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

export default function AboutPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 relative overflow-hidden">
      {/* Magical floating particles */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 text-2xl animate-float opacity-70">✨</div>
        <div className="absolute top-40 right-20 text-xl animate-bounce-slow opacity-60">🏰</div>
        <div className="absolute bottom-40 left-20 text-2xl animate-sparkle opacity-70">👑</div>
        <div className="absolute bottom-20 right-10 text-xl animate-float opacity-60">💖</div>
      </div>

      {/* Header */}
      <div className="bg-white/90 backdrop-blur-sm border-b-2 border-princess-pink/20 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              onClick={() => router.back()}
              variant="ghost"
              className="text-fairy-purple hover:text-princess-pink"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-playful font-bold bg-gradient-to-r from-princess-pink to-fairy-purple bg-clip-text text-transparent">
              🏰 Our Magical Story 🏰
            </h1>
            <div className="w-20" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-6xl mb-4">👑</div>
          <h2 className="text-4xl font-playful font-bold bg-gradient-to-r from-princess-pink via-fairy-purple to-magic-blue bg-clip-text text-transparent mb-4">
            Welcome to Little Princess Boutique! ✨
          </h2>
          <p className="text-xl font-cute text-fairy-purple max-w-3xl mx-auto">
            Where every little girl's dream of becoming a princess comes true through magical dresses and enchanting experiences.
          </p>
        </motion.div>

        <motion.div
          className="bg-white/90 backdrop-blur-sm rounded-3xl p-12 border-2 border-princess-pink/20 shadow-lg text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="text-6xl mb-6">🌟</div>
          <h3 className="text-3xl font-playful font-bold text-fairy-purple mb-6">
            Our Story is Being Written... ✨
          </h3>
          <p className="text-lg font-cute text-fairy-purple mb-8 max-w-2xl mx-auto">
            We're currently crafting the most magical story about how Little Princess Boutique came to be! 
            Check back soon for the full enchanting tale of our journey to bring joy to little princesses everywhere.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => router.push('/products')}
              className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              <span className="mr-2">👗</span>
              Shop Magical Dresses
              <span className="ml-2">✨</span>
            </Button>
            <Button
              onClick={() => router.push('/contact')}
              variant="outline"
              className="border-2 border-princess-pink text-fairy-purple font-playful font-bold text-lg px-8 py-4 rounded-full hover:bg-princess-pink/10 transition-all duration-300"
            >
              <span className="mr-2">💌</span>
              Contact Us
              <span className="ml-2">🌟</span>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
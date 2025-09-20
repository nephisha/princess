'use client'

import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

interface ComingSoonPageProps {
  title: string
  emoji: string
  description: string
  comingSoonMessage?: string
}

export function ComingSoonPage({ title, emoji, description, comingSoonMessage }: ComingSoonPageProps) {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 relative overflow-hidden">
      {/* Magical floating particles */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 text-2xl animate-float opacity-70">✨</div>
        <div className="absolute top-40 right-20 text-xl animate-bounce-slow opacity-60">🦄</div>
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
              {emoji} {title} {emoji}
            </h1>
            <div className="w-20" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10 flex items-center justify-center min-h-[80vh]">
        <motion.div
          className="bg-white/90 backdrop-blur-sm rounded-3xl p-12 border-2 border-princess-pink/20 shadow-lg text-center max-w-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.div
            className="text-8xl mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            {emoji}
          </motion.div>
          
          <h2 className="text-3xl font-playful font-bold text-fairy-purple mb-4">
            {title}
          </h2>
          
          <p className="text-lg font-cute text-fairy-purple mb-6">
            {description}
          </p>

          <div className="bg-sunshine-yellow/20 rounded-2xl p-6 border border-sunshine-yellow/30 mb-8">
            <p className="text-fairy-purple font-cute">
              <strong>✨ Coming Soon!</strong> {comingSoonMessage || "We're working on something magical for this page. Check back soon!"}
            </p>
          </div>
          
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
              onClick={() => router.push('/')}
              variant="outline"
              className="border-2 border-princess-pink text-fairy-purple font-playful font-bold text-lg px-8 py-4 rounded-full hover:bg-princess-pink/10 transition-all duration-300"
            >
              <span className="mr-2">🏠</span>
              Back to Home
              <span className="ml-2">🌟</span>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
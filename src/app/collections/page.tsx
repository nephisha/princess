'use client'

import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function CollectionsPage() {
  const router = useRouter()

  const collections = [
    {
      id: 'princess',
      name: 'Princess Collection',
      emoji: '👑',
      description: 'Regal dresses fit for true royalty! Featuring elegant designs with sparkles, crowns, and royal details that make every little girl feel like a princess.',
      features: ['Golden sparkles', 'Crown embellishments', 'Royal colors', 'Elegant silhouettes'],
      colors: ['Princess Pink', 'Royal Purple', 'Champagne Gold', 'Rose Gold'],
      image: 'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=600&h=800&fit=crop&crop=center',
      gradient: 'from-princess-pink to-fairy-purple',
      ageRange: '2-8 years',
      dressCount: 12
    },
    {
      id: 'fantasy',
      name: 'Fantasy Collection',
      emoji: '🦄',
      description: 'Magical dresses inspired by unicorns, fairies, and enchanted forests! Perfect for little dreamers who believe in magic and fairy tales.',
      features: ['Unicorn appliques', 'Rainbow colors', 'Fairy wings', 'Magical prints'],
      colors: ['Rainbow', 'Pastel Rainbow', 'Silver Unicorn', 'Fairy Pink'],
      image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=600&h=800&fit=crop&crop=center',
      gradient: 'from-magic-blue to-mint-green',
      ageRange: '3-8 years',
      dressCount: 8
    },
    {
      id: 'garden',
      name: 'Garden Collection',
      emoji: '🌸',
      description: 'Nature-inspired dresses with beautiful floral patterns, butterfly details, and garden themes. Perfect for outdoor adventures and spring celebrations!',
      features: ['Floral patterns', 'Butterfly appliques', 'Nature colors', 'Soft fabrics'],
      colors: ['Garden Green', 'Butterfly Blue', 'Flower Pink', 'Sunshine Yellow'],
      image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&h=800&fit=crop&crop=center',
      gradient: 'from-mint-green to-sunshine-yellow',
      ageRange: '2-7 years',
      dressCount: 10
    },
    {
      id: 'ocean',
      name: 'Ocean Collection',
      emoji: '🧜‍♀️',
      description: 'Dive into underwater adventures with mermaid-inspired dresses! Featuring shimmering scales, ocean blues, and magical sea creature details.',
      features: ['Sequined scales', 'Mermaid silhouettes', 'Ocean colors', 'Shimmer effects'],
      colors: ['Ocean Blue', 'Seafoam Green', 'Pearl White', 'Coral Pink'],
      image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&h=800&fit=crop&crop=center',
      gradient: 'from-sky-blue to-mint-green',
      ageRange: '3-8 years',
      dressCount: 6
    }
  ]

  const handleViewCollection = (collectionName: string) => {
    router.push(`/products?category=${encodeURIComponent(collectionName)}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 relative overflow-hidden">
      {/* Magical floating particles */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 text-2xl animate-float opacity-70">✨</div>
        <div className="absolute top-40 right-20 text-xl animate-bounce-slow opacity-60">🦄</div>
        <div className="absolute bottom-40 left-20 text-2xl animate-sparkle opacity-70">👑</div>
        <div className="absolute bottom-20 right-10 text-xl animate-float opacity-60">🌈</div>
        <div className="absolute top-60 left-1/4 text-lg animate-bounce-slow opacity-50">🌸</div>
        <div className="absolute bottom-60 right-1/3 text-xl animate-sparkle opacity-60">🧜‍♀️</div>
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
              ✨ Magical Collections ✨
            </h1>
            <div className="w-20" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Introduction */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-6xl mb-4">👗</div>
          <h2 className="text-4xl lg:text-5xl font-playful font-bold bg-gradient-to-r from-princess-pink via-fairy-purple to-magic-blue bg-clip-text text-transparent mb-4">
            Discover Our Magical Collections! ✨
          </h2>
          <p className="text-xl font-cute text-fairy-purple max-w-3xl mx-auto">
            Each collection is carefully crafted to spark imagination and create magical moments. 
            From royal princesses to mystical unicorns, find the perfect dress for every adventure! 👑
          </p>
        </motion.div>

        {/* Collections Grid */}
        <div className="space-y-16">
          {collections.map((collection, index) => (
            <motion.div
              key={collection.id}
              className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${
                index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''
              }`}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
            >
              {/* Collection Image */}
              <div className={`${index % 2 === 1 ? 'lg:col-start-2' : ''} relative`}>
                <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl">
                  <Image
                    src={collection.image}
                    alt={collection.name}
                    fill
                    className="object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${collection.gradient} opacity-20`} />
                  
                  {/* Collection Badge */}
                  <div className="absolute top-6 left-6">
                    <div className={`bg-gradient-to-r ${collection.gradient} text-white px-4 py-2 rounded-full font-playful font-bold flex items-center space-x-2 shadow-lg`}>
                      <span className="text-2xl">{collection.emoji}</span>
                      <span>{collection.name}</span>
                    </div>
                  </div>

                  {/* Stats Badge */}
                  <div className="absolute bottom-6 right-6">
                    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
                      <div className="text-center">
                        <div className="text-2xl font-playful font-bold text-fairy-purple">
                          {collection.dressCount}
                        </div>
                        <div className="text-sm font-cute text-fairy-purple">Dresses</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Collection Details */}
              <div className={`${index % 2 === 1 ? 'lg:col-start-1 lg:row-start-1' : ''} space-y-6`}>
                <div>
                  <div className="flex items-center space-x-3 mb-4">
                    <span className="text-5xl">{collection.emoji}</span>
                    <h3 className="text-3xl lg:text-4xl font-playful font-bold text-fairy-purple">
                      {collection.name}
                    </h3>
                  </div>
                  <p className="text-lg font-cute text-fairy-purple leading-relaxed">
                    {collection.description}
                  </p>
                </div>

                {/* Features */}
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-princess-pink/20">
                  <h4 className="text-xl font-playful font-bold text-fairy-purple mb-4 flex items-center">
                    <span className="mr-2">✨</span>
                    Special Features
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {collection.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center space-x-2">
                        <span className="text-lg">🌟</span>
                        <span className="font-cute text-fairy-purple">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Colors */}
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-princess-pink/20">
                  <h4 className="text-xl font-playful font-bold text-fairy-purple mb-4 flex items-center">
                    <span className="mr-2">🎨</span>
                    Available Colors
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {collection.colors.map((color, colorIndex) => (
                      <div key={colorIndex} className="flex items-center space-x-2 bg-white/60 rounded-full px-3 py-2">
                        <div className="w-4 h-4 rounded-full border border-white shadow-sm bg-gradient-to-r from-princess-pink to-fairy-purple" />
                        <span className="font-cute text-fairy-purple text-sm">{color}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Age Range & CTA */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="bg-sunshine-yellow/20 rounded-2xl px-4 py-3 border border-sunshine-yellow/30">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">👶</span>
                      <span className="font-playful font-bold text-fairy-purple">
                        Ages {collection.ageRange}
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={() => handleViewCollection(collection.name)}
                    className={`bg-gradient-to-r ${collection.gradient} text-white font-playful font-bold text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 group`}
                  >
                    <span className="mr-2">{collection.emoji}</span>
                    Explore Collection
                    <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Call to Action */}
        <motion.div
          className="text-center mt-16 bg-gradient-to-r from-princess-pink/10 via-fairy-purple/10 to-magic-blue/10 rounded-3xl p-12 border-2 border-princess-pink/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <div className="text-6xl mb-4">💖</div>
          <h3 className="text-3xl font-playful font-bold text-fairy-purple mb-4">
            Can't Decide Which Collection to Choose?
          </h3>
          <p className="text-xl font-cute text-fairy-purple mb-8 max-w-2xl mx-auto">
            Every little princess is unique! Browse all our magical dresses or contact our 
            Princess Support Team for personalized recommendations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => router.push('/products')}
              className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              <span className="mr-2">👗</span>
              Browse All Dresses
              <span className="ml-2">✨</span>
            </Button>
            <Button
              onClick={() => router.push('/contact')}
              variant="outline"
              className="border-2 border-princess-pink text-fairy-purple font-playful font-bold text-lg px-8 py-4 rounded-full hover:bg-princess-pink/10 transition-all duration-300"
            >
              <span className="mr-2">💌</span>
              Get Recommendations
              <span className="ml-2">🌟</span>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
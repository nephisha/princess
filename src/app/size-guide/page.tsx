'use client'

import { motion } from 'framer-motion'
import { ArrowLeft, Ruler, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

export default function SizeGuidePage() {
  const router = useRouter()

  const sizeChart = [
    {
      size: '2T',
      age: '2 years',
      chest: '20"',
      waist: '19"',
      length: '16"',
      weight: '24-28 lbs',
      height: '32-35"'
    },
    {
      size: '3T',
      age: '3 years',
      chest: '21"',
      waist: '19.5"',
      length: '17"',
      weight: '28-32 lbs',
      height: '35-38"'
    },
    {
      size: '4T',
      age: '4 years',
      chest: '22"',
      waist: '20"',
      length: '18"',
      weight: '32-36 lbs',
      height: '38-41"'
    },
    {
      size: '5T',
      age: '5 years',
      chest: '23"',
      waist: '20.5"',
      length: '19"',
      weight: '36-42 lbs',
      height: '41-44"'
    },
    {
      size: '6',
      age: '6 years',
      chest: '24"',
      waist: '21"',
      length: '20"',
      weight: '42-48 lbs',
      height: '44-47"'
    },
    {
      size: '7',
      age: '7 years',
      chest: '25"',
      waist: '21.5"',
      length: '21"',
      weight: '48-54 lbs',
      height: '47-50"'
    },
    {
      size: '8',
      age: '8 years',
      chest: '26"',
      waist: '22"',
      length: '22"',
      weight: '54-60 lbs',
      height: '50-53"'
    }
  ]

  const measurementTips = [
    {
      title: 'Chest Measurement',
      description: 'Measure around the fullest part of the chest, keeping the tape measure level.',
      icon: '📏',
      tip: 'Make sure your little princess is standing straight with arms at her sides!'
    },
    {
      title: 'Waist Measurement',
      description: 'Measure around the natural waistline, which is the narrowest part of the torso.',
      icon: '⭕',
      tip: 'The tape should be snug but not tight - you should be able to fit one finger underneath.'
    },
    {
      title: 'Length Measurement',
      description: 'Measure from the shoulder to the desired hem length.',
      icon: '📐',
      tip: 'Consider if your princess prefers shorter or longer dresses for comfort and play!'
    },
    {
      title: 'Height & Weight',
      description: 'Use these as general guidelines along with the specific measurements.',
      icon: '📊',
      tip: 'Every child grows differently - measurements are more accurate than age alone!'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 relative overflow-hidden">
      {/* Magical floating particles */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 text-2xl animate-float opacity-70">✨</div>
        <div className="absolute top-40 right-20 text-xl animate-bounce-slow opacity-60">📏</div>
        <div className="absolute bottom-40 left-20 text-2xl animate-sparkle opacity-70">👗</div>
        <div className="absolute bottom-20 right-10 text-xl animate-float opacity-60">👑</div>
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
              📏 Princess Size Guide 📏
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
          <h2 className="text-4xl font-playful font-bold bg-gradient-to-r from-princess-pink via-fairy-purple to-magic-blue bg-clip-text text-transparent mb-4">
            Find the Perfect Fit for Your Little Princess! ✨
          </h2>
          <p className="text-xl font-cute text-fairy-purple max-w-3xl mx-auto">
            Every princess deserves a dress that fits perfectly! Use our magical size guide to ensure 
            your little one gets the most comfortable and beautiful fit. 👑
          </p>
        </motion.div>

        {/* Measurement Tips */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-3xl font-playful font-bold text-fairy-purple text-center mb-8 flex items-center justify-center">
            <span className="mr-3">📐</span>
            How to Measure Your Princess
            <span className="ml-3">📐</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {measurementTips.map((tip, index) => (
              <motion.div
                key={index}
                className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 border-2 border-princess-pink/20 shadow-lg hover:shadow-xl transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
              >
                <div className="flex items-start space-x-4">
                  <div className="text-4xl">{tip.icon}</div>
                  <div className="flex-1">
                    <h4 className="text-xl font-playful font-bold text-fairy-purple mb-2">
                      {tip.title}
                    </h4>
                    <p className="text-fairy-purple font-cute mb-3">
                      {tip.description}
                    </p>
                    <div className="bg-sunshine-yellow/20 rounded-2xl p-3 border border-sunshine-yellow/30">
                      <p className="text-sm font-cute text-fairy-purple font-medium">
                        💡 <strong>Princess Tip:</strong> {tip.tip}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Size Chart */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-3xl font-playful font-bold text-fairy-purple text-center mb-8 flex items-center justify-center">
            <span className="mr-3">📊</span>
            Princess Size Chart
            <span className="ml-3">📊</span>
          </h3>

          <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-lg overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-princess-pink/20">
                  <th className="text-left py-4 px-3 font-playful font-bold text-fairy-purple">Size</th>
                  <th className="text-left py-4 px-3 font-playful font-bold text-fairy-purple">Age</th>
                  <th className="text-left py-4 px-3 font-playful font-bold text-fairy-purple">Chest</th>
                  <th className="text-left py-4 px-3 font-playful font-bold text-fairy-purple">Waist</th>
                  <th className="text-left py-4 px-3 font-playful font-bold text-fairy-purple">Length</th>
                  <th className="text-left py-4 px-3 font-playful font-bold text-fairy-purple">Weight</th>
                  <th className="text-left py-4 px-3 font-playful font-bold text-fairy-purple">Height</th>
                </tr>
              </thead>
              <tbody>
                {sizeChart.map((size, index) => (
                  <tr 
                    key={size.size}
                    className={`border-b border-princess-pink/10 hover:bg-princess-pink/5 transition-colors ${
                      index % 2 === 0 ? 'bg-white/50' : 'bg-princess-pink/5'
                    }`}
                  >
                    <td className="py-4 px-3">
                      <span className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white px-3 py-1 rounded-full font-playful font-bold text-sm">
                        {size.size}
                      </span>
                    </td>
                    <td className="py-4 px-3 font-cute text-fairy-purple">{size.age}</td>
                    <td className="py-4 px-3 font-cute text-fairy-purple">{size.chest}</td>
                    <td className="py-4 px-3 font-cute text-fairy-purple">{size.waist}</td>
                    <td className="py-4 px-3 font-cute text-fairy-purple">{size.length}</td>
                    <td className="py-4 px-3 font-cute text-fairy-purple">{size.weight}</td>
                    <td className="py-4 px-3 font-cute text-fairy-purple">{size.height}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Additional Tips */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-lg">
            <h4 className="text-2xl font-playful font-bold text-fairy-purple mb-4 flex items-center">
              <span className="mr-3">🎯</span>
              Perfect Fit Tips
            </h4>
            <ul className="space-y-3 font-cute text-fairy-purple">
              <li className="flex items-start space-x-2">
                <span className="text-lg">✨</span>
                <span>If measurements fall between sizes, choose the larger size for comfort</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-lg">✨</span>
                <span>Consider your princess's preference for loose or fitted styles</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-lg">✨</span>
                <span>Our dresses have some stretch for comfortable movement and play</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-lg">✨</span>
                <span>When in doubt, contact our Princess Support Team for personalized help!</span>
              </li>
            </ul>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-lg">
            <h4 className="text-2xl font-playful font-bold text-fairy-purple mb-4 flex items-center">
              <span className="mr-3">💝</span>
              Care & Comfort
            </h4>
            <ul className="space-y-3 font-cute text-fairy-purple">
              <li className="flex items-start space-x-2">
                <span className="text-lg">👗</span>
                <span>All our dresses are made with soft, child-safe materials</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-lg">👗</span>
                <span>Easy-care fabrics that maintain their magical appearance</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-lg">👗</span>
                <span>Comfortable fits designed for active little princesses</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-lg">👗</span>
                <span>30-day exchange policy if the size isn't quite right</span>
              </li>
            </ul>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          className="text-center bg-gradient-to-r from-princess-pink/10 via-fairy-purple/10 to-magic-blue/10 rounded-3xl p-12 border-2 border-princess-pink/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-6xl mb-4">💖</div>
          <h3 className="text-3xl font-playful font-bold text-fairy-purple mb-4">
            Still Need Help Finding the Perfect Size?
          </h3>
          <p className="text-xl font-cute text-fairy-purple mb-8 max-w-2xl mx-auto">
            Our Princess Support Team is here to help! We want every little princess to have 
            the perfect fit for maximum comfort and magical moments.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => router.push('/contact')}
              className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              <span className="mr-2">💌</span>
              Contact Princess Support
              <span className="ml-2">✨</span>
            </Button>
            <Button
              onClick={() => router.push('/products')}
              variant="outline"
              className="border-2 border-princess-pink text-fairy-purple font-playful font-bold text-lg px-8 py-4 rounded-full hover:bg-princess-pink/10 transition-all duration-300"
            >
              <span className="mr-2">👗</span>
              Shop Magical Dresses
              <span className="ml-2">🌟</span>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Mail, Phone, MapPin, Clock, Send, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'

export default function ContactPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  
  const [formData, setFormData] = useState({
    parentName: '',
    email: '',
    phone: '',
    subject: '',
    princessName: '',
    princessAge: '',
    message: ''
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    setIsSubmitted(true)
    setIsSubmitting(false)
  }

  const contactMethods = [
    {
      icon: Mail,
      title: 'Email Us',
      description: 'Send us a message anytime!',
      contact: 'hello@littleprincessboutique.com',
      response: 'We respond within 24 hours',
      color: 'from-princess-pink to-fairy-purple'
    },
    {
      icon: Phone,
      title: 'Call Us',
      description: 'Speak with our Princess Support Team',
      contact: '1-800-PRINCESS (1-800-774-6237)',
      response: 'Mon-Fri: 9AM-6PM EST',
      color: 'from-magic-blue to-mint-green'
    },
    {
      icon: MapPin,
      title: 'Visit Our Boutique',
      description: 'Come see our magical dresses in person!',
      contact: '123 Princess Lane, Fairytale City, FC 12345',
      response: 'Mon-Sat: 10AM-7PM, Sun: 12PM-5PM',
      color: 'from-sunshine-yellow to-peach'
    }
  ]

  const faqItems = [
    {
      question: 'What sizes do you offer?',
      answer: 'We offer sizes 2T through 8, designed for ages 2-8 years. Check our Size Guide for detailed measurements!',
      emoji: '📏'
    },
    {
      question: 'How do I care for the dresses?',
      answer: 'Most dresses are machine washable on gentle cycle. Sequined dresses should be hand washed. Always check the care label!',
      emoji: '🧺'
    },
    {
      question: 'Do you offer international shipping?',
      answer: 'Currently we ship within the United States. International shipping is coming soon - join our newsletter for updates!',
      emoji: '🌍'
    },
    {
      question: 'Can I return or exchange a dress?',
      answer: 'Yes! We offer 30-day returns and exchanges. The dress must be in original condition with tags attached.',
      emoji: '🔄'
    }
  ]

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 flex items-center justify-center">
        <motion.div
          className="text-center bg-white/90 backdrop-blur-sm rounded-3xl p-12 border-2 border-princess-pink/20 shadow-xl max-w-2xl mx-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            className="text-8xl mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            💌
          </motion.div>
          
          <h1 className="text-4xl font-playful font-bold bg-gradient-to-r from-princess-pink to-fairy-purple bg-clip-text text-transparent mb-4">
            Message Sent! ✨
          </h1>
          
          <p className="text-xl font-cute text-fairy-purple mb-8">
            Thank you for contacting Little Princess Boutique! Our Princess Support Team will get back to you within 24 hours. 👑
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => router.push('/products')}
              className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold rounded-full px-8 py-3"
            >
              <span className="mr-2">👗</span>
              Continue Shopping
            </Button>
            <Button
              onClick={() => router.push('/')}
              variant="outline"
              className="border-2 border-princess-pink text-fairy-purple font-playful font-bold rounded-full px-8 py-3"
            >
              <span className="mr-2">🏠</span>
              Back to Home
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 relative overflow-hidden">
      {/* Magical floating particles */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-20 left-10 text-2xl animate-float opacity-70">✨</div>
        <div className="absolute top-40 right-20 text-xl animate-bounce-slow opacity-60">💌</div>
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
              💌 Contact Princess Support 💌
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
          <div className="text-6xl mb-4">👑</div>
          <h2 className="text-4xl font-playful font-bold bg-gradient-to-r from-princess-pink via-fairy-purple to-magic-blue bg-clip-text text-transparent mb-4">
            We're Here to Help Your Little Princess! ✨
          </h2>
          <p className="text-xl font-cute text-fairy-purple max-w-3xl mx-auto">
            Have questions about sizes, care instructions, or need help choosing the perfect dress? 
            Our Princess Support Team is here to make your experience magical! 💖
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Methods */}
          <div className="lg:col-span-1 space-y-6">
            <h3 className="text-2xl font-playful font-bold text-fairy-purple text-center mb-6">
              Get in Touch! 📞
            </h3>
            
            {contactMethods.map((method, index) => (
              <motion.div
                key={index}
                className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 border-2 border-princess-pink/20 shadow-lg hover:shadow-xl transition-all duration-300"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-start space-x-4">
                  <div className={`bg-gradient-to-r ${method.color} p-3 rounded-2xl shadow-lg`}>
                    <method.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-playful font-bold text-fairy-purple mb-2">
                      {method.title}
                    </h4>
                    <p className="text-sm font-cute text-fairy-purple mb-2">
                      {method.description}
                    </p>
                    <p className="text-sm font-cute font-bold text-princess-pink mb-1">
                      {method.contact}
                    </p>
                    <p className="text-xs font-cute text-fairy-purple/70">
                      {method.response}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* FAQ Section */}
            <motion.div
              className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 border-2 border-princess-pink/20 shadow-lg"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h4 className="text-xl font-playful font-bold text-fairy-purple mb-4 flex items-center">
                <span className="mr-2">❓</span>
                Quick Answers
              </h4>
              <div className="space-y-4">
                {faqItems.map((faq, index) => (
                  <div key={index} className="border-b border-princess-pink/10 last:border-b-0 pb-3 last:pb-0">
                    <div className="flex items-start space-x-2">
                      <span className="text-lg">{faq.emoji}</span>
                      <div>
                        <h5 className="font-playful font-bold text-fairy-purple text-sm mb-1">
                          {faq.question}
                        </h5>
                        <p className="font-cute text-fairy-purple text-xs">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <motion.div
              className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-princess-pink/20 shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="text-2xl font-playful font-bold text-fairy-purple mb-6 text-center flex items-center justify-center">
                <span className="mr-3">💌</span>
                Send Us a Message
                <span className="ml-3">✨</span>
              </h3>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Parent Name *"
                    type="text"
                    value={formData.parentName}
                    onChange={(e) => handleInputChange('parentName', e.target.value)}
                    placeholder="Enter your name"
                    required
                  />

                  <Input
                    label="Email Address *"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter your email"
                    required
                  />

                  <Input
                    label="Phone Number"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="Enter your phone number"
                  />

                  <Select
                    label="How can we help? *"
                    value={formData.subject}
                    onChange={(e) => handleInputChange('subject', e.target.value)}
                    required
                  >
                    <option value="">Select a topic</option>
                    <option value="sizing">Size & Fit Questions</option>
                    <option value="care">Care Instructions</option>
                    <option value="order">Order Status</option>
                    <option value="return">Returns & Exchanges</option>
                    <option value="recommendation">Dress Recommendations</option>
                    <option value="other">Other Questions</option>
                  </Select>

                  <Input
                    label="Princess Name"
                    type="text"
                    value={formData.princessName}
                    onChange={(e) => handleInputChange('princessName', e.target.value)}
                    placeholder="Your little princess's name ✨"
                  />

                  <Select
                    label="Princess Age"
                    value={formData.princessAge}
                    onChange={(e) => handleInputChange('princessAge', e.target.value)}
                  >
                    <option value="">Select age</option>
                    <option value="2">2 years old</option>
                    <option value="3">3 years old</option>
                    <option value="4">4 years old</option>
                    <option value="5">5 years old</option>
                    <option value="6">6 years old</option>
                    <option value="7">7 years old</option>
                    <option value="8">8 years old</option>
                  </Select>
                </div>

                <Textarea
                  label="Your Message *"
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  placeholder="Tell us how we can help make your princess's experience magical! ✨"
                  rows={5}
                  required
                />

                <div className="bg-mint-green/10 rounded-2xl p-4 border border-mint-green/30">
                  <div className="flex items-start space-x-2">
                    <Heart className="h-5 w-5 text-mint-green mt-0.5" />
                    <div className="text-sm font-cute text-fairy-purple">
                      <strong>Princess Promise:</strong> We treat every message with care and respond within 24 hours. 
                      Your little princess's happiness is our top priority! 👑
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting || !formData.parentName || !formData.email || !formData.subject || !formData.message}
                  className="w-full bg-gradient-to-r from-princess-pink to-fairy-purple text-white py-4 rounded-full font-playful font-bold text-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Sending Magic...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <Send className="h-5 w-5" />
                      <span>Send Message</span>
                      <span className="text-xl">✨</span>
                    </div>
                  )}
                </Button>
              </form>
            </motion.div>
          </div>
        </div>

        {/* Additional Info */}
        <motion.div
          className="mt-12 text-center bg-gradient-to-r from-princess-pink/10 via-fairy-purple/10 to-magic-blue/10 rounded-3xl p-8 border-2 border-princess-pink/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="text-4xl mb-4">🏰</div>
          <h3 className="text-2xl font-playful font-bold text-fairy-purple mb-4">
            Visit Our Magical Boutique!
          </h3>
          <p className="text-lg font-cute text-fairy-purple mb-6 max-w-2xl mx-auto">
            Want to see our dresses in person? Visit our boutique for a truly magical experience! 
            Your little princess can try on dresses and feel like royalty.
          </p>
          <div className="flex items-center justify-center space-x-2 text-fairy-purple font-cute">
            <Clock className="h-5 w-5" />
            <span>Open Monday-Saturday 10AM-7PM, Sunday 12PM-5PM</span>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
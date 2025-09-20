import Link from 'next/link'
import { Heart, Mail, Phone, MapPin, Star } from 'lucide-react'

export function Footer() {
  const footerLinks = {
    boutique: [
      { name: '🏰 Our Story', href: '/about' },
      { name: '👑 Princess Promise', href: '/promise' },
      { name: '📏 Size Guide', href: '/size-guide' },
      { name: '✨ Care Instructions', href: '/care' },
    ],
    parents: [
      { name: '🛡️ Safety First', href: '/safety' },
      { name: '📞 Parent Support', href: '/contact' },
      { name: '🚚 Shipping & Returns', href: '/shipping' },
      { name: '💝 Gift Cards', href: '/gift-cards' },
    ],
    collections: [
      { name: '👑 Princess Collection', href: '/products?category=Princess Collection' },
      { name: '🦄 Fantasy Collection', href: '/products?category=Fantasy Collection' },
      { name: '🌸 Garden Collection', href: '/products?category=Garden Collection' },
      { name: '🧜‍♀️ Ocean Collection', href: '/products?category=Ocean Collection' },
    ],
  }

  const socialLinks = [
    { name: 'Instagram', emoji: '📸', href: '#', description: 'See little princesses in our dresses!' },
    { name: 'Facebook', emoji: '👥', href: '#', description: 'Join our parent community' },
    { name: 'Pinterest', emoji: '📌', href: '#', description: 'Princess style inspiration' },
    { name: 'TikTok', emoji: '🎵', href: '#', description: 'Fun princess moments' },
  ]

  return (
    <footer className="bg-gradient-to-br from-fairy-purple via-princess-pink to-magic-blue text-white relative overflow-hidden">
      {/* Magical background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 text-3xl animate-float opacity-30">✨</div>
        <div className="absolute top-20 right-20 text-2xl animate-bounce-slow opacity-20">🦄</div>
        <div className="absolute bottom-20 left-1/4 text-2xl animate-sparkle opacity-25">👑</div>
        <div className="absolute bottom-10 right-10 text-3xl animate-float opacity-30">🌈</div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        {/* Newsletter Section - Compact Design */}
        <div className="mb-12">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 max-w-3xl mx-auto">
            <div className="flex flex-col md:flex-row items-center gap-6">
              {/* Left side - Content */}
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                  <span className="text-2xl">💌</span>
                  <h3 className="text-xl font-playful font-bold text-white">
                    Join Our Royal Newsletter!
                  </h3>
                  <span className="text-2xl">👑</span>
                </div>
                <p className="text-white/90 font-cute text-sm">
                  Get exclusive discounts, new arrivals & princess tips! ✨
                </p>
              </div>
              
              {/* Right side - Form */}
              <div className="flex-shrink-0 w-full md:w-auto">
                <div className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto md:mx-0">
                  <input
                    type="email"
                    placeholder="Enter email address"
                    className="flex-1 px-4 py-2.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 font-cute text-sm"
                  />
                  <button className="bg-white text-fairy-purple px-6 py-2.5 rounded-full font-playful font-bold hover:bg-white/90 transition-all duration-300 transform hover:scale-105 text-sm whitespace-nowrap">
                    Subscribe ✨
                  </button>
                </div>
                <p className="text-xs font-cute text-white/60 mt-2 text-center md:text-left">
                  No spam, unsubscribe anytime 🛡️
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="lg:col-span-1 space-y-6">
            <Link href="/" className="flex items-center space-x-3">
              <div className="relative">
                <div className="h-12 w-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
                  <span className="text-2xl">👑</span>
                </div>
                <div className="absolute -top-1 -right-1 text-lg animate-sparkle">✨</div>
              </div>
              <div>
                <span className="text-2xl font-playful font-bold text-white">
                  Little Princess
                </span>
                <div className="text-lg font-cute text-white/90 -mt-1">Boutique</div>
              </div>
            </Link>
            
            <p className="text-white/90 font-cute leading-relaxed">
              Where every little girl becomes royalty! ✨ Creating magical moments with enchanting dresses 
              that spark imagination and joy.
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-2">
              <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 flex items-center space-x-2">
                <span className="text-sm">🛡️</span>
                <span className="font-cute text-xs text-white">Safe Materials</span>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 flex items-center space-x-2">
                <span className="text-sm">🚚</span>
                <span className="font-cute text-xs text-white">Free Shipping</span>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 flex items-center space-x-2">
                <span className="text-sm">⭐</span>
                <span className="font-cute text-xs text-white">4.9 Rating</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-playful font-bold text-white mb-4 flex items-center">
              <span className="mr-2">🏰</span>
              Quick Links
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="text-white/80 hover:text-white font-cute transition-colors hover:translate-x-1 transform duration-200 block">
                  🏰 Our Story
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="text-white/80 hover:text-white font-cute transition-colors hover:translate-x-1 transform duration-200 block">
                  📏 Size Guide
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-white/80 hover:text-white font-cute transition-colors hover:translate-x-1 transform duration-200 block">
                  🚚 Shipping & Returns
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-white/80 hover:text-white font-cute transition-colors hover:translate-x-1 transform duration-200 block">
                  📞 Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Collections */}
          <div>
            <h3 className="text-lg font-playful font-bold text-white mb-4 flex items-center">
              <span className="mr-2">👗</span>
              Collections
            </h3>
            <ul className="space-y-3">
              {footerLinks.collections.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/80 hover:text-white font-cute transition-colors hover:translate-x-1 transform duration-200 block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="text-lg font-playful font-bold text-white mb-4 flex items-center">
              <span className="mr-2">💌</span>
              Connect With Us
            </h3>
            
            {/* Contact Info */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 rounded-full p-2">
                  <Mail className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="font-cute text-white/80 text-sm">hello@littleprincess.com</div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 rounded-full p-2">
                  <Phone className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="font-cute text-white/80 text-sm">1-800-PRINCESS</div>
                </div>
              </div>
            </div>

            {/* Social Links - Compact */}
            <div>
              <h4 className="font-playful font-bold text-white text-sm mb-3">Follow Our Magic! ✨</h4>
              <div className="flex space-x-3">
                {socialLinks.map((social) => (
                  <Link
                    key={social.name}
                    href={social.href}
                    className="bg-white/10 backdrop-blur-sm rounded-full p-3 hover:bg-white/20 transition-all duration-300 transform hover:scale-110"
                    title={social.description}
                  >
                    <span className="text-xl">{social.emoji}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-white/20 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Heart className="h-4 w-4 text-pink-200 animate-pulse" />
              <p className="text-white/90 font-cute">
                © 2024 Little Princess Boutique. Made with love for little princesses everywhere! ✨
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/privacy" className="text-white/70 hover:text-white font-cute text-sm transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-white/70 hover:text-white font-cute text-sm transition-colors">
                Terms of Service
              </Link>
              <Link href="/accessibility" className="text-white/70 hover:text-white font-cute text-sm transition-colors">
                Accessibility
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
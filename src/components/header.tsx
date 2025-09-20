'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { ShoppingBag, Search, Menu, X, User, LogOut, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCartStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { useSession, signOut } from 'next-auth/react'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const { toggleCart, getTotalItems } = useCartStore()
  const totalItems = getTotalItems()
  const { data: session, status } = useSession()
  const userMenuRef = useRef<HTMLDivElement>(null)

  // Handle hydration
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Close user menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const navigation = [
    { name: '🏠 Home', href: '/' },
    { name: '👗 Dresses', href: '/products' },
    { name: '🎀 Collections', href: '/collections' },
    { name: '📏 Size Guide', href: '/size-guide' },
    { name: '💌 Contact', href: '/contact' },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-princess-pink/20 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 shadow-lg">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-princess-pink to-fairy-purple flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <span className="text-2xl">👑</span>
              </div>
              <div className="absolute -top-1 -right-1 text-lg animate-sparkle">✨</div>
            </div>
            <div>
              <span className="text-2xl font-playful font-bold bg-gradient-to-r from-princess-pink to-fairy-purple bg-clip-text text-transparent">
                Little Princess
              </span>
              <div className="text-sm font-cute text-fairy-purple -mt-1">Boutique</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-playful font-medium text-fairy-purple transition-all duration-300 hover:text-princess-pink hover:scale-110 px-3 py-2 rounded-full hover:bg-princess-pink/10"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="hidden sm:flex hover:bg-princess-pink/10 hover:text-princess-pink transition-all duration-300 rounded-full"
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* User Account */}
            <div className="hidden sm:block relative">
              {!isClient || status === "loading" ? (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="hover:bg-princess-pink/10 hover:text-princess-pink transition-all duration-300 rounded-full"
                  disabled
                >
                  <User className="h-5 w-5 animate-pulse" />
                </Button>
              ) : session ? (
                <div className="relative" ref={userMenuRef}>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="hover:bg-princess-pink/10 hover:text-princess-pink transition-all duration-300 rounded-full"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  >
                    <User className="h-5 w-5" />
                  </Button>
                  
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-princess-pink/20 py-2 z-50">
                      <div className="px-4 py-2 border-b border-princess-pink/20">
                        <p className="text-sm font-medium text-fairy-purple">{session.user?.name}</p>
                        <p className="text-xs text-gray-500">{session.user?.email}</p>
                        {session.user?.role === 'admin' && (
                          <Badge className="mt-1 text-xs bg-princess-pink text-white">Admin</Badge>
                        )}
                      </div>
                      
                      {session.user?.role === 'admin' && (
                        <Link
                          href="/admin"
                          className="flex items-center px-4 py-2 text-sm text-fairy-purple hover:bg-princess-pink/10 transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <Settings className="h-4 w-4 mr-2" />
                          Admin Dashboard
                        </Link>
                      )}
                      
                      <Link
                        href="/account"
                        className="flex items-center px-4 py-2 text-sm text-fairy-purple hover:bg-princess-pink/10 transition-colors"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <User className="h-4 w-4 mr-2" />
                        My Account
                      </Link>
                      
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false)
                          signOut()
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-fairy-purple hover:bg-princess-pink/10 transition-colors"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link href="/auth/signin">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="hover:bg-princess-pink/10 hover:text-princess-pink transition-all duration-300 rounded-full"
                    >
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/auth/signup">
                    <Button 
                      size="sm"
                      className="bg-gradient-to-r from-princess-pink to-fairy-purple text-white hover:scale-105 transition-all duration-300 rounded-full"
                    >
                      Sign Up
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleCart}
              className="relative hover:bg-princess-pink/10 hover:text-princess-pink transition-all duration-300 rounded-full group"
            >
              <span className="text-2xl group-hover:animate-bounce-slow">🛍️</span>
              {isClient && totalItems > 0 && (
                <Badge className="absolute -right-2 -top-2 h-6 w-6 rounded-full p-0 text-xs bg-gradient-to-r from-princess-pink to-fairy-purple text-white font-playful font-bold animate-pulse">
                  {totalItems}
                </Badge>
              )}
            </Button>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden hover:bg-princess-pink/10 hover:text-princess-pink transition-all duration-300 rounded-full"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={cn(
            "md:hidden overflow-hidden transition-all duration-300 ease-in-out bg-white/95 backdrop-blur-sm rounded-2xl mx-4 border-2 border-princess-pink/20",
            isMenuOpen ? "max-h-80 pb-4 mt-4" : "max-h-0"
          )}
        >
          <nav className="flex flex-col space-y-4 pt-4 px-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-playful font-medium text-fairy-purple transition-all duration-300 hover:text-princess-pink hover:bg-princess-pink/10 px-3 py-2 rounded-full"
                onClick={() => setIsMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <div className="flex flex-col space-y-2 pt-4 border-t-2 border-princess-pink/20">
              <Button variant="ghost" size="sm" className="justify-start font-playful text-fairy-purple hover:text-princess-pink hover:bg-princess-pink/10 rounded-full">
                <Search className="h-4 w-4 mr-2" />
                🔍 Search Dresses
              </Button>
              
              {!isClient || status === "loading" ? (
                <Button variant="ghost" size="sm" className="justify-start font-playful text-fairy-purple rounded-full" disabled>
                  <User className="h-4 w-4 mr-2 animate-pulse" />
                  Loading...
                </Button>
              ) : session ? (
                <>
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium text-fairy-purple">{session.user?.name}</p>
                    <p className="text-xs text-gray-500">{session.user?.email}</p>
                    {session.user?.role === 'admin' && (
                      <Badge className="mt-1 text-xs bg-princess-pink text-white">Admin</Badge>
                    )}
                  </div>
                  
                  {session.user?.role === 'admin' && (
                    <Link href="/admin" onClick={() => setIsMenuOpen(false)}>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="justify-start font-playful text-fairy-purple hover:text-princess-pink hover:bg-princess-pink/10 rounded-full w-full"
                      >
                        <Settings className="h-4 w-4 mr-2" />
                        Admin Dashboard
                      </Button>
                    </Link>
                  )}
                  
                  <Link href="/account" onClick={() => setIsMenuOpen(false)}>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="justify-start font-playful text-fairy-purple hover:text-princess-pink hover:bg-princess-pink/10 rounded-full w-full"
                    >
                      <User className="h-4 w-4 mr-2" />
                      My Account
                    </Button>
                  </Link>
                  
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="justify-start font-playful text-fairy-purple hover:text-princess-pink hover:bg-princess-pink/10 rounded-full"
                    onClick={() => {
                      setIsMenuOpen(false)
                      signOut()
                    }}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/auth/signin" onClick={() => setIsMenuOpen(false)}>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="justify-start font-playful text-fairy-purple hover:text-princess-pink hover:bg-princess-pink/10 rounded-full w-full"
                    >
                      <User className="h-4 w-4 mr-2" />
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/auth/signup" onClick={() => setIsMenuOpen(false)}>
                    <Button 
                      size="sm"
                      className="justify-start bg-gradient-to-r from-princess-pink to-fairy-purple text-white hover:scale-105 transition-all duration-300 rounded-full w-full"
                    >
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
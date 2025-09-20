'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function CategoriesPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to collections page
    router.replace('/collections')
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-yellow-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4 animate-bounce-slow">👑</div>
        <p className="text-xl font-playful font-bold text-fairy-purple">
          Redirecting to Collections... ✨
        </p>
      </div>
    </div>
  )
}
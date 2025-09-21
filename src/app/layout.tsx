import type { Metadata } from 'next'
import { Inter, Fredoka, Nunito } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/header'
import { CartSidebar } from '@/components/cart-sidebar'
import { Footer } from '@/components/footer'
import { SessionProvider } from '@/components/providers/session-provider'
import { ToastProvider } from '@/contexts/toast-context'

const inter = Inter({ subsets: ['latin'] })
const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  weight: ['300', '400', '500', '600', '700']
})
const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  weight: ['200', '300', '400', '500', '600', '700', '800']
})

export const metadata: Metadata = {
  title: 'ModernShop - Premium E-commerce Experience',
  description: 'Discover premium products with modern design and exceptional user experience. Shop the latest in electronics, fashion, home goods, and more.',
  keywords: 'e-commerce, premium products, modern design, online shopping',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${fredoka.variable} ${nunito.variable}`}>
        <SessionProvider>
          <ToastProvider>
            <Header />
            <main className="min-h-screen">{children}</main>
            <Footer />
            <CartSidebar />
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
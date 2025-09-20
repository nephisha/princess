import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Product } from '@/types/database'

export interface CartItem {
  id: string
  name: string
  price: number
  image: string
  description: string
  category: string
  quantity: number
  size?: string
  color?: string
}

interface CartStore {
  items: CartItem[]
  isOpen: boolean
  addItem: (product: Product, size?: string, color?: string) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  toggleCart: () => void
  getTotalItems: () => number
  getTotalPrice: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (product, size, color) => {
        const items = get().items
        const itemKey = `${product.id}-${size || 'default'}-${color || 'default'}`
        const existingItem = items.find((item) => 
          item.id === product.id && item.size === size && item.color === color
        )
        
        if (existingItem) {
          set({
            items: items.map((item) =>
              item.id === product.id && item.size === size && item.color === color
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
          })
        } else {
          const cartItem: CartItem = {
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.images[0] || '/placeholder.jpg',
            description: product.description || '',
            category: product.category,
            quantity: 1,
            size,
            color
          }
          set({ items: [...items, cartItem] })
        }
      },
      removeItem: (productId) => {
        set({ items: get().items.filter((item) => item.id !== productId) })
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId)
          return
        }
        
        set({
          items: get().items.map((item) =>
            item.id === productId ? { ...item, quantity } : item
          ),
        })
      },
      clearCart: () => set({ items: [] }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),
      getTotalPrice: () => get().items.reduce((total, item) => total + item.price * item.quantity, 0),
    }),
    {
      name: 'cart-storage',
    }
  )
)
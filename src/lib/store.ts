import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Product } from '@/types/database'

export interface CartItem {
  id: string
  name: string
  price: number
  formattedPrice?: string
  images: string[] // Changed from single image to images array
  description: string
  category: string
  quantity: number
  size?: string
  color?: string
  maxQuantity?: number // Add max quantity based on inventory
  inventoryStatus?: 'in_stock' | 'low_stock' | 'out_of_stock'
}

interface CartStore {
  items: CartItem[]
  isOpen: boolean
  addItem: (product: any, size?: string, color?: string) => Promise<boolean> // Return success status
  removeItem: (productId: string, size?: string, color?: string) => void // Enhanced to handle size/color
  updateQuantity: (productId: string, quantity: number, size?: string, color?: string) => void
  clearCart: () => void
  toggleCart: () => void
  getTotalItems: () => number
  getTotalPrice: () => number
  validateCartItem: (productId: string, size?: string, color?: string) => Promise<boolean>
}

// Helper function to validate inventory
async function validateInventory(productId: string, size?: string, quantity: number = 1): Promise<{ isValid: boolean; maxQuantity: number; status: string }> {
  try {
    const response = await fetch(`/api/products/${productId}?includeInventory=true`)
    if (!response.ok) {
      return { isValid: false, maxQuantity: 0, status: 'error' }
    }

    const data = await response.json()
    if (!data.success || !data.product) {
      return { isValid: false, maxQuantity: 0, status: 'not_found' }
    }

    const product = data.product
    if (!product.inventory || product.inventory.status === 'out_of_stock') {
      return { isValid: false, maxQuantity: 0, status: 'out_of_stock' }
    }

    // If size is specified, check specific size inventory
    if (size && product.inventory.availableSizes) {
      if (!product.inventory.availableSizes.includes(size)) {
        return { isValid: false, maxQuantity: 0, status: 'size_unavailable' }
      }
    }

    const maxQuantity = product.inventory.totalQuantity || 0
    const isValid = quantity <= maxQuantity

    return {
      isValid,
      maxQuantity,
      status: product.inventory.status
    }
  } catch (error) {
    console.error('Error validating inventory:', error)
    return { isValid: false, maxQuantity: 0, status: 'error' }
  }
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: async (product, size, color) => {
        // Validate size selection for products that have sizes
        if (product.sizes && product.sizes.length > 0 && !size) {
          console.warn('Size is required for this product')
          return false
        }

        // Validate inventory
        const validation = await validateInventory(product.id, size, 1)
        if (!validation.isValid) {
          console.warn('Product not available:', validation.status)
          return false
        }

        const items = get().items
        const existingItem = items.find((item) =>
          item.id === product.id && item.size === size && item.color === color
        )

        if (existingItem) {
          // Check if we can add one more
          const newQuantity = existingItem.quantity + 1
          const quantityValidation = await validateInventory(product.id, size, newQuantity)

          if (!quantityValidation.isValid) {
            console.warn('Cannot add more items - insufficient inventory')
            return false
          }

          set({
            items: items.map((item) =>
              item.id === product.id && item.size === size && item.color === color
                ? {
                  ...item,
                  quantity: newQuantity,
                  maxQuantity: quantityValidation.maxQuantity,
                  inventoryStatus: quantityValidation.status as any
                }
                : item
            ),
          })
        } else {
          const cartItem: CartItem = {
            id: product.id,
            name: product.name,
            price: product.price,
            formattedPrice: product.formattedPrice,
            images: Array.isArray(product.images) ? product.images : [product.images].filter(Boolean),
            description: product.description || '',
            category: product.category,
            quantity: 1,
            size,
            color,
            maxQuantity: validation.maxQuantity,
            inventoryStatus: validation.status as any
          }
          set({ items: [...items, cartItem] })
        }

        return true
      },
      removeItem: (productId, size, color) => {
        set({
          items: get().items.filter((item) =>
            !(item.id === productId &&
              (size === undefined || item.size === size) &&
              (color === undefined || item.color === color))
          )
        })
      },
      updateQuantity: async (productId, quantity, size, color) => {
        if (quantity <= 0) {
          get().removeItem(productId, size, color)
          return
        }

        // Validate new quantity
        const validation = await validateInventory(productId, size, quantity)
        if (!validation.isValid) {
          console.warn('Cannot update quantity - insufficient inventory')
          return
        }

        set({
          items: get().items.map((item) =>
            item.id === productId &&
              (size === undefined || item.size === size) &&
              (color === undefined || item.color === color)
              ? {
                ...item,
                quantity,
                maxQuantity: validation.maxQuantity,
                inventoryStatus: validation.status as any
              }
              : item
          ),
        })
      },
      validateCartItem: async (productId, size, color) => {
        const item = get().items.find(item =>
          item.id === productId && item.size === size && item.color === color
        )

        if (!item) return false

        const validation = await validateInventory(productId, size, item.quantity)
        return validation.isValid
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
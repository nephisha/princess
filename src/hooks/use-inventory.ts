'use client'

import { useState, useEffect, useCallback } from 'react'

export interface InventoryItem {
    size: string
    quantity: number
    reservedQuantity: number
}

export interface StockStatus {
    size: string
    quantity: number
    availableQuantity: number
    status: 'available' | 'low' | 'out-of-stock'
}

// Simple in-memory cache for inventory data
const inventoryCache = new Map<string, { data: InventoryItem[], timestamp: number }>()
const CACHE_DURATION = 30000 // 30 seconds

export function useInventory(productId: string | null) {
    const [inventory, setInventory] = useState<InventoryItem[]>([])
    const [stockStatus, setStockStatus] = useState<StockStatus[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchInventory = useCallback(async (productId: string) => {
        // Check cache first
        const cached = inventoryCache.get(productId)
        const now = Date.now()

        if (cached && (now - cached.timestamp) < CACHE_DURATION) {
            setInventory(cached.data)
            return cached.data
        }

        setIsLoading(true)
        setError(null)

        try {
            const response = await fetch(`/api/admin/inventory?productId=${productId}`)

            if (!response.ok) {
                throw new Error(`Failed to fetch inventory: ${response.statusText}`)
            }

            const data = await response.json()

            if (!data.success) {
                throw new Error(data.message || 'Failed to fetch inventory')
            }

            const inventoryData = data.inventory || []

            // Cache the result
            inventoryCache.set(productId, {
                data: inventoryData,
                timestamp: now
            })

            setInventory(inventoryData)
            return inventoryData
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
            setError(errorMessage)
            console.error('Error fetching inventory:', err)

            // Return empty array on error to allow graceful fallback
            return []
        } finally {
            setIsLoading(false)
        }
    }, [])

    // Convert inventory to stock status
    useEffect(() => {
        const status: StockStatus[] = inventory.map(item => {
            const availableQuantity = Math.max(0, item.quantity - item.reservedQuantity)
            let stockStatus: 'available' | 'low' | 'out-of-stock'

            if (availableQuantity === 0) {
                stockStatus = 'out-of-stock'
            } else if (availableQuantity <= 5) {
                stockStatus = 'low'
            } else {
                stockStatus = 'available'
            }

            return {
                size: item.size,
                quantity: item.quantity,
                availableQuantity,
                status: stockStatus
            }
        })

        setStockStatus(status)
    }, [inventory])

    // Fetch inventory when productId changes
    useEffect(() => {
        if (productId) {
            fetchInventory(productId)
        } else {
            setInventory([])
            setStockStatus([])
            setError(null)
        }
    }, [productId, fetchInventory])

    // Refresh function to manually update inventory
    const refresh = useCallback(() => {
        if (productId) {
            // Clear cache for this product
            inventoryCache.delete(productId)
            fetchInventory(productId)
        }
    }, [productId, fetchInventory])

    // Get stock status for a specific size
    const getStockForSize = useCallback((size: string): StockStatus | null => {
        return stockStatus.find(item => item.size === size) || null
    }, [stockStatus])

    // Check if a size is available
    const isSizeAvailable = useCallback((size: string): boolean => {
        const stock = getStockForSize(size)
        return stock ? stock.status !== 'out-of-stock' : true // Default to available if no data
    }, [getStockForSize])

    return {
        inventory,
        stockStatus,
        isLoading,
        error,
        refresh,
        getStockForSize,
        isSizeAvailable
    }
}
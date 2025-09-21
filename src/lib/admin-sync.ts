// Admin sync utilities for real-time updates

export interface SyncEvent {
    type: 'product_updated' | 'inventory_updated' | 'product_status_changed' | 'image_uploaded';
    productId: string;
    data: any;
    timestamp: string;
}

export class AdminSync {
    private static listeners: Map<string, (event: SyncEvent) => void> = new Map();

    /**
     * Subscribe to product changes
     */
    static subscribe(productId: string, callback: (event: SyncEvent) => void): () => void {
        const key = `product_${productId}`;
        this.listeners.set(key, callback);

        // Return unsubscribe function
        return () => {
            this.listeners.delete(key);
        };
    }

    /**
     * Notify all listeners of a product change
     */
    static notify(event: SyncEvent): void {
        const key = `product_${event.productId}`;
        const callback = this.listeners.get(key);
        if (callback) {
            callback(event);
        }
    }

    /**
     * Sync product changes to frontend
     */
    static async syncProductChange(productId: string, action: string, data?: any): Promise<any> {
        try {
            const response = await fetch('/api/admin/products/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId,
                    action,
                    data,
                }),
            });

            const result = await response.json();

            if (result.success) {
                // Notify listeners
                this.notify({
                    type: this.getEventType(action),
                    productId,
                    data: result.product,
                    timestamp: result.timestamp,
                });
            }

            return result;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Get current product status
     */
    static async getProductStatus(productId: string): Promise<any> {
        try {
            const response = await fetch(`/api/admin/products/sync?productId=${productId}`);
            return await response.json();
        } catch (error) {
            throw error;
        }
    }

    /**
     * Upload images and sync to product
     */
    static async uploadImages(files: FileList, productId?: string): Promise<any> {
        try {
            const formData = new FormData();

            for (let i = 0; i < files.length; i++) {
                formData.append('images', files[i]);
            }

            if (productId) {
                formData.append('productId', productId);
            }

            const response = await fetch('/api/admin/upload-images', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (result.success && productId) {
                // Notify listeners of image upload
                this.notify({
                    type: 'image_uploaded',
                    productId,
                    data: { imageUrls: result.imageUrls },
                    timestamp: new Date().toISOString(),
                });
            }

            return result;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Delete image and sync to product
     */
    static async deleteImage(imagePath: string, productId?: string): Promise<any> {
        try {
            const response = await fetch(`/api/admin/upload-images?path=${encodeURIComponent(imagePath)}`, {
                method: 'DELETE',
            });

            const result = await response.json();

            if (result.success && productId) {
                // Notify listeners of image deletion
                this.notify({
                    type: 'image_uploaded', // Reuse same event type
                    productId,
                    data: { deletedImage: imagePath },
                    timestamp: new Date().toISOString(),
                });
            }

            return result;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Update inventory and sync to frontend
     */
    static async updateInventory(productId: string, size: string, quantity: number): Promise<any> {
        return this.syncProductChange(productId, 'update_inventory', {
            size,
            quantity,
        });
    }

    /**
     * Bulk update inventory
     */
    static async bulkUpdateInventory(updates: Array<{
        productId: string;
        size: string;
        quantity?: number;
        reservedQuantity?: number;
    }>): Promise<any> {
        try {
            const response = await fetch('/api/admin/products/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId: 'bulk',
                    action: 'bulk_inventory_update',
                    data: { updates },
                }),
            });

            const result = await response.json();

            if (result.success) {
                // Notify listeners for each updated product
                updates.forEach(update => {
                    this.notify({
                        type: 'inventory_updated',
                        productId: update.productId,
                        data: update,
                        timestamp: new Date().toISOString(),
                    });
                });
            }

            return result;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Toggle product status
     */
    static async toggleProductStatus(productId: string, status: 'active' | 'featured' | 'draft'): Promise<any> {
        const actionMap = {
            active: 'activate_product',
            featured: 'toggle_featured',
            draft: 'set_draft',
        };

        return this.syncProductChange(productId, actionMap[status]);
    }

    private static getEventType(action: string): SyncEvent['type'] {
        switch (action) {
            case 'update_inventory':
            case 'bulk_inventory_update':
                return 'inventory_updated';
            case 'activate_product':
            case 'deactivate_product':
            case 'toggle_featured':
            case 'set_draft':
                return 'product_status_changed';
            default:
                return 'product_updated';
        }
    }
}

// React hook for using admin sync
export function useAdminSync(productId?: string) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const syncProductChange = async (action: string, data?: any) => {
        if (!productId) return;

        setIsLoading(true);
        setError(null);

        try {
            const result = await AdminSync.syncProductChange(productId, action, data);
            return result;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Sync failed');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const uploadImages = async (files: FileList) => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await AdminSync.uploadImages(files, productId);
            return result;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Upload failed');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const updateInventory = async (size: string, quantity: number) => {
        if (!productId) return;

        setIsLoading(true);
        setError(null);

        try {
            const result = await AdminSync.updateInventory(productId, size, quantity);
            return result;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Inventory update failed');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        isLoading,
        error,
        syncProductChange,
        uploadImages,
        updateInventory,
    };
}

// Import useState for the hook
import { useState } from 'react';
'use client';

import { useState, useEffect } from 'react';
import { Check, AlertCircle } from 'lucide-react';

interface InventoryItem {
    size: string;
    color?: string;
    quantity: number;
    reserved?: number;
    available?: number;
}

interface ProductVariantSelectorProps {
    sizes: string[];
    colors: string[];
    inventory: InventoryItem[];
    price: number;
    originalPrice?: number;
    currency: string;
    onVariantChange: (variant: { size: string; color?: string; isAvailable: boolean; price: number }) => void;
    className?: string;
}

export default function ProductVariantSelector({
    sizes,
    colors,
    inventory,
    price,
    originalPrice,
    currency,
    onVariantChange,
    className = ''
}: ProductVariantSelectorProps) {
    const [selectedSize, setSelectedSize] = useState<string>('');
    const [selectedColor, setSelectedColor] = useState<string>('');
    const [availabilityMap, setAvailabilityMap] = useState<Map<string, number>>(new Map());

    // Create availability map from inventory
    useEffect(() => {
        const map = new Map<string, number>();

        inventory.forEach(item => {
            const key = colors.length > 0 ? `${item.size}-${item.color || ''}` : item.size;
            const available = item.available !== undefined ? item.available : item.quantity - (item.reserved || 0);
            map.set(key, Math.max(0, available));
        });

        setAvailabilityMap(map);
    }, [inventory, colors]);

    // Check if a specific variant combination is available
    const isVariantAvailable = (size: string, color?: string): number => {
        const key = colors.length > 0 ? `${size}-${color || ''}` : size;
        return availabilityMap.get(key) || 0;
    };

    // Get available colors for selected size
    const getAvailableColorsForSize = (size: string): string[] => {
        if (colors.length === 0) return [];

        return colors.filter(color => {
            const quantity = isVariantAvailable(size, color);
            return quantity > 0;
        });
    };

    // Get available sizes for selected color
    const getAvailableSizesForColor = (color?: string): string[] => {
        return sizes.filter(size => {
            const quantity = isVariantAvailable(size, color);
            return quantity > 0;
        });
    };

    // Handle size selection
    const handleSizeSelect = (size: string) => {
        setSelectedSize(size);

        // If colors exist, check if current color is still available with new size
        if (colors.length > 0) {
            const availableColors = getAvailableColorsForSize(size);

            if (selectedColor && !availableColors.includes(selectedColor)) {
                // Reset color if current selection is not available with new size
                setSelectedColor('');
            } else if (!selectedColor && availableColors.length > 0) {
                // Auto-select first available color if none selected
                setSelectedColor(availableColors[0]);
            }
        }
    };

    // Handle color selection
    const handleColorSelect = (color: string) => {
        setSelectedColor(color);

        // Check if current size is still available with new color
        const availableSizes = getAvailableSizesForColor(color);

        if (selectedSize && !availableSizes.includes(selectedSize)) {
            // Reset size if current selection is not available with new color
            setSelectedSize('');
        }
    };

    // Notify parent component of variant changes
    useEffect(() => {
        if (selectedSize) {
            const hasColors = colors.length > 0;
            const isComplete = !hasColors || (hasColors && selectedColor);

            if (isComplete) {
                const quantity = isVariantAvailable(selectedSize, selectedColor);
                const isAvailable = quantity > 0;

                onVariantChange({
                    size: selectedSize,
                    color: hasColors ? selectedColor : undefined,
                    isAvailable,
                    price: price // Could be variant-specific pricing in the future
                });
            }
        }
    }, [selectedSize, selectedColor, availabilityMap, colors.length, price, onVariantChange]);

    // Format price display
    const formatPrice = (amount: number): string => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    // Get stock status text
    const getStockStatus = (quantity: number): { text: string; className: string } => {
        if (quantity === 0) {
            return { text: 'Out of Stock', className: 'text-red-600' };
        } else if (quantity <= 5) {
            return { text: `Only ${quantity} left`, className: 'text-orange-600' };
        } else {
            return { text: 'In Stock', className: 'text-green-600' };
        }
    };

    const currentQuantity = selectedSize ? isVariantAvailable(selectedSize, selectedColor) : 0;
    const stockStatus = getStockStatus(currentQuantity);

    return (
        <div className={`product-variant-selector space-y-6 ${className}`}>
            {/* Price Display */}
            <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-gray-900">
                    {formatPrice(price)}
                </span>
                {originalPrice && originalPrice > price && (
                    <span className="text-lg text-gray-500 line-through">
                        {formatPrice(originalPrice)}
                    </span>
                )}
            </div>

            {/* Size Selection */}
            {sizes.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-gray-900">Size</h3>
                        {selectedSize && (
                            <span className="text-sm text-gray-600">Selected: {selectedSize}</span>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {sizes.map((size) => {
                            const availableColors = colors.length > 0 ? getAvailableColorsForSize(size) : [];
                            const isAvailable = colors.length > 0 ? availableColors.length > 0 : isVariantAvailable(size) > 0;
                            const isSelected = selectedSize === size;

                            return (
                                <button
                                    key={size}
                                    onClick={() => isAvailable ? handleSizeSelect(size) : null}
                                    disabled={!isAvailable}
                                    className={`
                    relative px-4 py-2 border rounded-md text-sm font-medium transition-all duration-200
                    ${isSelected
                                            ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-200'
                                            : isAvailable
                                                ? 'border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50'
                                                : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                                        }
                  `}
                                    aria-label={`Size ${size}${!isAvailable ? ' - Out of stock' : ''}`}
                                >
                                    {size}
                                    {isSelected && (
                                        <Check className="absolute -top-1 -right-1 w-4 h-4 text-blue-600 bg-white rounded-full" />
                                    )}
                                    {!isAvailable && (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-full h-0.5 bg-gray-400 rotate-45"></div>
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Color Selection */}
            {colors.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-gray-900">Color</h3>
                        {selectedColor && (
                            <span className="text-sm text-gray-600">Selected: {selectedColor}</span>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {colors.map((color) => {
                            const availableSizes = selectedSize ? [selectedSize] : getAvailableSizesForColor(color);
                            const isAvailable = selectedSize ? isVariantAvailable(selectedSize, color) > 0 : availableSizes.length > 0;
                            const isSelected = selectedColor === color;

                            return (
                                <button
                                    key={color}
                                    onClick={() => isAvailable ? handleColorSelect(color) : null}
                                    disabled={!isAvailable}
                                    className={`
                    relative px-4 py-2 border rounded-md text-sm font-medium transition-all duration-200 min-w-[80px]
                    ${isSelected
                                            ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-200'
                                            : isAvailable
                                                ? 'border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50'
                                                : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                                        }
                  `}
                                    aria-label={`Color ${color}${!isAvailable ? ' - Out of stock' : ''}`}
                                >
                                    <div className="flex items-center gap-2">
                                        {/* Color swatch */}
                                        <div
                                            className={`w-4 h-4 rounded-full border border-gray-300 ${!isAvailable ? 'opacity-50' : ''
                                                }`}
                                            style={{
                                                backgroundColor: color.toLowerCase().includes('white') ? '#ffffff' :
                                                    color.toLowerCase().includes('black') ? '#000000' :
                                                        color.toLowerCase().includes('red') ? '#ef4444' :
                                                            color.toLowerCase().includes('blue') ? '#3b82f6' :
                                                                color.toLowerCase().includes('green') ? '#10b981' :
                                                                    color.toLowerCase().includes('yellow') ? '#f59e0b' :
                                                                        color.toLowerCase().includes('pink') ? '#ec4899' :
                                                                            color.toLowerCase().includes('purple') ? '#8b5cf6' :
                                                                                color.toLowerCase().includes('gray') || color.toLowerCase().includes('grey') ? '#6b7280' :
                                                                                    '#9ca3af'
                                            }}
                                        />
                                        <span>{color}</span>
                                    </div>
                                    {isSelected && (
                                        <Check className="absolute -top-1 -right-1 w-4 h-4 text-blue-600 bg-white rounded-full" />
                                    )}
                                    {!isAvailable && (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-full h-0.5 bg-gray-400 rotate-45"></div>
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Stock Status */}
            {selectedSize && (colors.length === 0 || selectedColor) && (
                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-md">
                    <AlertCircle className={`w-4 h-4 ${stockStatus.className}`} />
                    <span className={`text-sm font-medium ${stockStatus.className}`}>
                        {stockStatus.text}
                    </span>
                </div>
            )}

            {/* Selection Requirements */}
            {(!selectedSize || (colors.length > 0 && !selectedColor)) && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <p className="text-sm text-blue-800">
                        {!selectedSize && colors.length > 0 && !selectedColor
                            ? 'Please select a size and color'
                            : !selectedSize
                                ? 'Please select a size'
                                : 'Please select a color'
                        }
                    </p>
                </div>
            )}
        </div>
    );
}
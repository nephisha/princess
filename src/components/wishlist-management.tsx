'use client';

import { useState } from 'react';
import {
    Heart,
    Trash2,
    ShoppingCart,
    Package,
    Plus,
    Edit3,
    Share2,
    Move,
    CheckSquare,
    Square,
    MoreHorizontal,
    Eye,
    EyeOff,
    AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWishlist, WishlistItem, Wishlist } from '@/hooks/use-wishlist';
import Image from 'next/image';
import Link from 'next/link';

interface WishlistManagementProps {
    className?: string;
}

export function WishlistManagement({ className = '' }: WishlistManagementProps) {
    const {
        wishlists,
        loading,
        selectedItems,
        createWishlist,
        updateWishlist,
        deleteWishlist,
        moveItemToWishlist,
        addItemToCart,
        addSelectedToCart,
        removeSelectedItems,
        toggleItemSelection,
        selectAllItems,
        clearSelection,
        shareWishlist,
        checkPriceDrops,
    } = useWishlist();

    const [activeWishlist, setActiveWishlist] = useState<string>('');
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showMoveDialog, setShowMoveDialog] = useState(false);
    const [newWishlistName, setNewWishlistName] = useState('');
    const [newWishlistPublic, setNewWishlistPublic] = useState(false);
    const [editingWishlist, setEditingWishlist] = useState<string | null>(null);
    const [priceDrops, setPriceDrops] = useState<any[]>([]);
    const [showPriceDrops, setShowPriceDrops] = useState(false);

    // Get the active wishlist or default to the first one
    const currentWishlist = activeWishlist
        ? wishlists.find(w => w.id === activeWishlist)
        : wishlists.find(w => w.isDefault) || wishlists[0];

    const handleCreateWishlist = async () => {
        if (!newWishlistName.trim()) return;

        const success = await createWishlist(newWishlistName, newWishlistPublic);
        if (success) {
            setNewWishlistName('');
            setNewWishlistPublic(false);
            setShowCreateForm(false);
        }
    };

    const handleUpdateWishlist = async (wishlistId: string, updates: { name?: string; isPublic?: boolean }) => {
        const success = await updateWishlist(wishlistId, updates);
        if (success) {
            setEditingWishlist(null);
        }
    };

    const handleShareWishlist = async (wishlistId: string) => {
        const shareUrl = await shareWishlist(wishlistId);
        if (shareUrl) {
            try {
                await navigator.share({
                    title: 'My Wishlist',
                    text: 'Check out my wishlist!',
                    url: shareUrl,
                });
            } catch (error) {
                // Fallback to copying URL
                navigator.clipboard.writeText(shareUrl);
                alert('Share link copied to clipboard!');
            }
        }
    };

    const handleCheckPriceDrops = async () => {
        const drops = await checkPriceDrops();
        setPriceDrops(drops);
        setShowPriceDrops(true);
    };

    const handleMoveSelectedItems = async (toWishlistId: string) => {
        if (!currentWishlist || selectedItems.size === 0) return;

        const itemsToMove = currentWishlist.items.filter(item => selectedItems.has(item.id));
        let successCount = 0;

        for (const item of itemsToMove) {
            const success = await moveItemToWishlist(item.id, currentWishlist.id, toWishlistId);
            if (success) successCount++;
        }

        if (successCount > 0) {
            clearSelection();
            setShowMoveDialog(false);
            alert(`Moved ${successCount} item${successCount !== 1 ? 's' : ''} successfully!`);
        }
    };

    if (loading) {
        return (
            <div className={`${className}`}>
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-48 mb-4"></div>
                    <div className="space-y-4">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="flex space-x-4">
                                <div className="bg-gray-200 rounded-lg h-24 w-24"></div>
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`${className}`}>
            {/* Header with Wishlist Tabs */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <Heart className="h-8 w-8 text-pink-500" />
                        <h1 className="text-3xl font-bold text-gray-900">My Wishlists</h1>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            onClick={handleCheckPriceDrops}
                            variant="outline"
                            size="sm"
                            className="text-orange-600 hover:text-orange-700"
                        >
                            <AlertCircle className="h-4 w-4 mr-1" />
                            Price Drops
                        </Button>
                        <Button
                            onClick={() => setShowCreateForm(true)}
                            size="sm"
                            className="bg-pink-500 hover:bg-pink-600"
                        >
                            <Plus className="h-4 w-4 mr-1" />
                            New Wishlist
                        </Button>
                    </div>
                </div>

                {/* Wishlist Tabs */}
                <div className="flex gap-2 mb-4 overflow-x-auto">
                    {wishlists.map((wishlist) => (
                        <button
                            key={wishlist.id}
                            onClick={() => setActiveWishlist(wishlist.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${(activeWishlist === wishlist.id || (!activeWishlist && wishlist.isDefault))
                                ? 'bg-pink-100 text-pink-700 border border-pink-200'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            <span>{wishlist.name}</span>
                            {wishlist.isDefault && (
                                <Badge variant="secondary" className="text-xs">Default</Badge>
                            )}
                            {wishlist.isPublic && (
                                <Eye className="h-3 w-3" />
                            )}
                            <Badge variant="outline" className="text-xs">
                                {wishlist.items.length}
                            </Badge>
                        </button>
                    ))}
                </div>

                {/* Bulk Actions */}
                {currentWishlist && selectedItems.size > 0 && (
                    <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <span className="text-sm text-blue-700">
                            {selectedItems.size} item{selectedItems.size !== 1 ? 's' : ''} selected
                        </span>
                        <div className="flex gap-2 ml-auto">
                            <Button
                                onClick={() => addSelectedToCart(currentWishlist.id)}
                                size="sm"
                                variant="outline"
                                className="text-blue-600 hover:text-blue-700"
                            >
                                <ShoppingCart className="h-4 w-4 mr-1" />
                                Add to Cart
                            </Button>
                            <Button
                                onClick={() => setShowMoveDialog(true)}
                                size="sm"
                                variant="outline"
                                className="text-blue-600 hover:text-blue-700"
                            >
                                <Move className="h-4 w-4 mr-1" />
                                Move
                            </Button>
                            <Button
                                onClick={() => removeSelectedItems(currentWishlist.id)}
                                size="sm"
                                variant="outline"
                                className="text-red-600 hover:text-red-700"
                            >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Remove
                            </Button>
                            <Button
                                onClick={clearSelection}
                                size="sm"
                                variant="outline"
                            >
                                Clear
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Current Wishlist Content */}
            {currentWishlist ? (
                <div>
                    {/* Wishlist Header */}
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-semibold">{currentWishlist.name}</h2>
                            {editingWishlist === currentWishlist.id ? (
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        defaultValue={currentWishlist.name}
                                        className="px-2 py-1 border rounded text-sm"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                handleUpdateWishlist(currentWishlist.id, {
                                                    name: (e.target as HTMLInputElement).value
                                                });
                                            }
                                        }}
                                    />
                                    <Button
                                        onClick={() => setEditingWishlist(null)}
                                        size="sm"
                                        variant="outline"
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    onClick={() => setEditingWishlist(currentWishlist.id)}
                                    size="sm"
                                    variant="ghost"
                                >
                                    <Edit3 className="h-4 w-4" />
                                </Button>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            {currentWishlist.items.length > 0 && (
                                <Button
                                    onClick={() => selectAllItems(currentWishlist.id)}
                                    size="sm"
                                    variant="outline"
                                >
                                    <CheckSquare className="h-4 w-4 mr-1" />
                                    Select All
                                </Button>
                            )}
                            <Button
                                onClick={() => handleShareWishlist(currentWishlist.id)}
                                size="sm"
                                variant="outline"
                            >
                                <Share2 className="h-4 w-4 mr-1" />
                                Share
                            </Button>
                        </div>
                    </div>

                    {/* Items Grid */}
                    {currentWishlist.items.length === 0 ? (
                        <div className="text-center py-16">
                            <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">This wishlist is empty</h3>
                            <p className="text-gray-600 mb-6">Start adding items you love!</p>
                            <Link href="/">
                                <Button className="bg-pink-500 hover:bg-pink-600">
                                    Start Shopping
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {currentWishlist.items.map((item) => (
                                <div key={item.id} className="group hover:shadow-lg transition-shadow bg-white rounded-lg border shadow-sm">
                                    <div className="p-4">
                                        {/* Selection Checkbox */}
                                        <div className="flex items-center justify-between mb-2">
                                            <button
                                                onClick={() => toggleItemSelection(item.id)}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                {selectedItems.has(item.id) ? (
                                                    <CheckSquare className="h-5 w-5 text-blue-600" />
                                                ) : (
                                                    <Square className="h-5 w-5" />
                                                )}
                                            </button>

                                            {/* Price Drop Indicator */}
                                            {item.product.originalPrice && item.product.originalPrice > item.product.price && (
                                                <Badge variant="destructive" className="text-xs">
                                                    {Math.round(((item.product.originalPrice - item.product.price) / item.product.originalPrice) * 100)}% OFF
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Product Image */}
                                        <Link href={`/products/${item.product.id}`}>
                                            <div className="aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden cursor-pointer">
                                                {item.product.images && item.product.images.length > 0 ? (
                                                    <Image
                                                        src={item.product.images[0]}
                                                        alt={item.product.name}
                                                        width={300}
                                                        height={300}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Package className="h-12 w-12 text-gray-400" />
                                                    </div>
                                                )}
                                            </div>
                                        </Link>

                                        {/* Product Info */}
                                        <div className="space-y-2">
                                            <Link href={`/products/${item.product.id}`}>
                                                <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-pink-600 cursor-pointer">
                                                    {item.product.name}
                                                </h3>
                                            </Link>

                                            <div className="flex items-center gap-2">
                                                <span className="text-lg font-bold text-pink-600">
                                                    ₹{Number(item.product.price).toFixed(2)}
                                                </span>
                                                {item.product.originalPrice && Number(item.product.originalPrice) > Number(item.product.price) && (
                                                    <span className="text-sm text-gray-500 line-through">
                                                        ₹{Number(item.product.originalPrice).toFixed(2)}
                                                    </span>
                                                )}
                                                <Badge variant="secondary" className="text-xs">
                                                    {item.product.category}
                                                </Badge>
                                            </div>

                                            {/* Size and Color */}
                                            {(item.size || item.color) && (
                                                <div className="flex gap-2 text-sm text-gray-600">
                                                    {item.size && <span>Size: {item.size}</span>}
                                                    {item.color && <span>Color: {item.color}</span>}
                                                </div>
                                            )}

                                            {/* Added Date */}
                                            <p className="text-xs text-gray-500">
                                                Added {new Date(item.addedAt).toLocaleDateString()}
                                            </p>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex gap-2 mt-4">
                                            <Button
                                                onClick={() => addItemToCart(item)}
                                                className="flex-1 bg-pink-500 hover:bg-pink-600"
                                                size="sm"
                                            >
                                                <ShoppingCart className="h-4 w-4 mr-1" />
                                                Add to Cart
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-center py-16">
                    <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No wishlists yet</h3>
                    <p className="text-gray-600 mb-6">Create your first wishlist to start saving items</p>
                    <Button
                        onClick={() => setShowCreateForm(true)}
                        className="bg-pink-500 hover:bg-pink-600"
                    >
                        <Plus className="h-4 w-4 mr-1" />
                        Create Wishlist
                    </Button>
                </div>
            )}

            {/* Create Wishlist Modal */}
            {showCreateForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold mb-4">Create New Wishlist</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Wishlist Name
                                </label>
                                <input
                                    type="text"
                                    value={newWishlistName}
                                    onChange={(e) => setNewWishlistName(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                                    placeholder="My Wishlist"
                                />
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="public"
                                    checked={newWishlistPublic}
                                    onChange={(e) => setNewWishlistPublic(e.target.checked)}
                                    className="mr-2"
                                />
                                <label htmlFor="public" className="text-sm text-gray-700">
                                    Make this wishlist public (others can view it)
                                </label>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-6">
                            <Button
                                onClick={handleCreateWishlist}
                                className="flex-1 bg-pink-500 hover:bg-pink-600"
                                disabled={!newWishlistName.trim()}
                            >
                                Create
                            </Button>
                            <Button
                                onClick={() => {
                                    setShowCreateForm(false);
                                    setNewWishlistName('');
                                    setNewWishlistPublic(false);
                                }}
                                variant="outline"
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Move Items Modal */}
            {showMoveDialog && currentWishlist && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold mb-4">Move Selected Items</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Move {selectedItems.size} item{selectedItems.size !== 1 ? 's' : ''} to:
                        </p>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {wishlists
                                .filter(w => w.id !== currentWishlist.id)
                                .map((wishlist) => (
                                    <button
                                        key={wishlist.id}
                                        onClick={() => handleMoveSelectedItems(wishlist.id)}
                                        className="w-full text-left p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium">{wishlist.name}</span>
                                            <div className="flex items-center gap-2">
                                                {wishlist.isDefault && (
                                                    <Badge variant="secondary" className="text-xs">Default</Badge>
                                                )}
                                                {wishlist.isPublic && (
                                                    <Eye className="h-3 w-3 text-gray-500" />
                                                )}
                                                <Badge variant="outline" className="text-xs">
                                                    {wishlist.items.length}
                                                </Badge>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                        </div>
                        <div className="flex gap-2 mt-6">
                            <Button
                                onClick={() => setShowMoveDialog(false)}
                                variant="outline"
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Price Drops Modal */}
            {showPriceDrops && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">Price Drops</h3>
                            <Button
                                onClick={() => setShowPriceDrops(false)}
                                variant="ghost"
                                size="sm"
                            >
                                ×
                            </Button>
                        </div>

                        {priceDrops.length === 0 ? (
                            <div className="text-center py-8">
                                <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-600">No price drops found in your wishlists</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {priceDrops.map((drop) => (
                                    <div key={drop.id} className="flex items-center gap-4 p-4 border rounded-lg">
                                        <Image
                                            src={drop.product.images[0] || '/placeholder-product.jpg'}
                                            alt={drop.product.name}
                                            width={60}
                                            height={60}
                                            className="rounded-lg object-cover"
                                        />
                                        <div className="flex-1">
                                            <h4 className="font-medium">{drop.product.name}</h4>
                                            <p className="text-sm text-gray-600">{drop.wishlistName}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-lg font-bold text-green-600">
                                                    ₹{Number(drop.currentPrice).toFixed(2)}
                                                </span>
                                                <span className="text-sm text-gray-500 line-through">
                                                    ₹{Number(drop.previousPrice).toFixed(2)}
                                                </span>
                                                <Badge variant="destructive" className="text-xs">
                                                    {drop.discountPercentage}% OFF
                                                </Badge>
                                            </div>
                                        </div>
                                        <Button
                                            onClick={() => addItemToCart(drop)}
                                            size="sm"
                                            className="bg-green-500 hover:bg-green-600"
                                        >
                                            <ShoppingCart className="h-4 w-4 mr-1" />
                                            Add to Cart
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
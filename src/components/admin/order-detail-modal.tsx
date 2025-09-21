'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface OrderDetailModalProps {
    orderId: string;
    isOpen: boolean;
    onClose: () => void;
    onOrderUpdate?: (updatedOrder: any) => void;
}

interface OrderDetail {
    id: string;
    orderNumber: string;
    customerEmail: string;
    customerName: string;
    customerPhone?: string;
    shippingAddress: any;
    billingAddress?: any;
    subtotalAmount: number;
    taxAmount: number;
    shippingAmount: number;
    totalAmount: number;
    status: string;
    paymentStatus: string;
    paymentIntentId?: string;
    notes?: string;
    trackingNumber?: string;
    shippedAt?: string;
    deliveredAt?: string;
    cancelledAt?: string;
    cancellationReason?: string;
    items: OrderItem[];
    statusHistory: OrderStatusHistoryItem[];
    createdAt: string;
    updatedAt: string;
}

interface OrderItem {
    id: string;
    productId: string;
    product: {
        id: string;
        name: string;
        description?: string;
        price: number;
        category: string;
        images: string[];
        sizes: string[];
        colors: string[];
        featured: boolean;
        active: boolean;
    };
    quantity: number;
    size?: string;
    color?: string;
    unitPrice: number;
    totalPrice: number;
}

interface OrderStatusHistoryItem {
    id: string;
    status: string;
    notes?: string;
    changedBy?: string;
    createdAt: string;
}

export default function OrderDetailModal({ orderId, isOpen, onClose, onOrderUpdate }: OrderDetailModalProps) {
    const [order, setOrder] = useState<OrderDetail | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('overview');
    const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
    const [showStatusConfirm, setShowStatusConfirm] = useState(false);
    const [pendingStatusUpdate, setPendingStatusUpdate] = useState<{
        status: string;
        notes?: string;
    } | null>(null);

    useEffect(() => {
        if (isOpen && orderId) {
            fetchOrderDetails();
        }
    }, [isOpen, orderId]);

    const fetchOrderDetails = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(`/api/admin/orders/${orderId}`);
            const data = await response.json();

            if (data.success) {
                setOrder(data.order);
            } else {
                setError(data.error || 'Failed to fetch order details');
            }
        } catch (error) {
            console.error('Error fetching order details:', error);
            setError('Failed to fetch order details');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (newStatus: string, notes?: string) => {
        if (!order) return;

        // Show confirmation for critical status changes
        const criticalStatuses = ['CANCELLED', 'REFUNDED'];
        if (criticalStatuses.includes(newStatus) && !showStatusConfirm) {
            setPendingStatusUpdate({ status: newStatus, notes });
            setShowStatusConfirm(true);
            return;
        }

        try {
            setStatusUpdateLoading(true);

            const response = await fetch(`/api/admin/orders/${orderId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    status: newStatus,
                    notes: notes || `Status updated to ${newStatus}`,
                    changedBy: 'admin', // In a real app, you'd use the admin's email
                }),
            });

            const data = await response.json();

            if (data.success) {
                // Update local order state
                setOrder(prev => prev ? {
                    ...prev,
                    status: data.order.status,
                    statusHistory: data.order.statusHistory,
                    updatedAt: data.order.updatedAt,
                    shippedAt: data.order.shippedAt,
                    deliveredAt: data.order.deliveredAt,
                    cancelledAt: data.order.cancelledAt,
                    cancellationReason: data.order.cancellationReason,
                } : null);

                // Notify parent component
                if (onOrderUpdate) {
                    onOrderUpdate(data.order);
                }

                // Reset confirmation state
                setShowStatusConfirm(false);
                setPendingStatusUpdate(null);
            } else {
                setError(data.error || 'Failed to update order status');
            }
        } catch (error) {
            console.error('Error updating order status:', error);
            setError('Failed to update order status');
        } finally {
            setStatusUpdateLoading(false);
        }
    };

    const confirmStatusUpdate = () => {
        if (pendingStatusUpdate) {
            handleStatusUpdate(pendingStatusUpdate.status, pendingStatusUpdate.notes);
        }
    };

    const cancelStatusUpdate = () => {
        setShowStatusConfirm(false);
        setPendingStatusUpdate(null);
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'confirmed':
                return 'bg-blue-100 text-blue-800';
            case 'processing':
                return 'bg-purple-100 text-purple-800';
            case 'shipped':
                return 'bg-indigo-100 text-indigo-800';
            case 'delivered':
                return 'bg-green-100 text-green-800';
            case 'cancelled':
                return 'bg-red-100 text-red-800';
            case 'refunded':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const formatAddress = (address: any) => {
        if (!address) return 'No address provided';

        return `${address.firstName} ${address.lastName}
${address.company ? address.company + '\n' : ''}${address.address1}
${address.address2 ? address.address2 + '\n' : ''}${address.city}, ${address.state} ${address.postalCode}
${address.country}${address.phone ? '\nPhone: ' + address.phone : ''}`;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Order Details
                        </h2>
                        {order && (
                            <p className="text-gray-600">
                                {order.orderNumber} • {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center space-x-4">
                        {order && (
                            <StatusUpdateDropdown
                                currentStatus={order.status}
                                onStatusUpdate={handleStatusUpdate}
                                loading={statusUpdateLoading}
                            />
                        )}
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                        >
                            ×
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
                        </div>
                    ) : error ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="text-center">
                                <p className="text-red-600 mb-4">{error}</p>
                                <Button onClick={fetchOrderDetails}>Try Again</Button>
                            </div>
                        </div>
                    ) : order ? (
                        <div className="h-full flex flex-col">
                            {/* Tabs */}
                            <div className="border-b border-gray-200">
                                <nav className="flex space-x-8 px-6">
                                    {[
                                        { id: 'overview', label: 'Overview' },
                                        { id: 'items', label: 'Items' },
                                        { id: 'customer', label: 'Customer' },
                                        { id: 'timeline', label: 'Timeline' }
                                    ].map((tab) => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                                                ? 'border-pink-500 text-pink-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                                }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </nav>
                            </div>

                            {/* Tab Content */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {activeTab === 'overview' && (
                                    <OverviewTab order={order} />
                                )}
                                {activeTab === 'items' && (
                                    <ItemsTab items={order.items} />
                                )}
                                {activeTab === 'customer' && (
                                    <CustomerTab order={order} />
                                )}
                                {activeTab === 'timeline' && (
                                    <TimelineTab statusHistory={order.statusHistory} />
                                )}
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Status Update Confirmation Dialog */}
                {showStatusConfirm && pendingStatusUpdate && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                            <div className="p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                    Confirm Status Change
                                </h3>
                                <p className="text-gray-600 mb-6">
                                    Are you sure you want to change the order status to{' '}
                                    <span className="font-semibold">{pendingStatusUpdate.status}</span>?
                                    {pendingStatusUpdate.status === 'CANCELLED' && (
                                        <span className="block mt-2 text-red-600">
                                            This action cannot be undone and will cancel the order.
                                        </span>
                                    )}
                                    {pendingStatusUpdate.status === 'REFUNDED' && (
                                        <span className="block mt-2 text-red-600">
                                            This will mark the order as refunded. Make sure the refund has been processed.
                                        </span>
                                    )}
                                </p>
                                <div className="flex justify-end space-x-3">
                                    <Button
                                        onClick={cancelStatusUpdate}
                                        variant="outline"
                                        disabled={statusUpdateLoading}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={confirmStatusUpdate}
                                        disabled={statusUpdateLoading}
                                        className="bg-red-600 hover:bg-red-700 text-white"
                                    >
                                        {statusUpdateLoading ? 'Updating...' : 'Confirm'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// Overview Tab Component
function OverviewTab({ order }: { order: OrderDetail }) {
    return (
        <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <Badge className={getStatusColor(order.status)}>
                            {order.status}
                        </Badge>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Payment Status</p>
                        <Badge className={order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                            {order.paymentStatus}
                        </Badge>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Amount</p>
                        <p className="text-lg font-semibold">${order.totalAmount.toFixed(2)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Items</p>
                        <p className="text-lg font-semibold">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</p>
                    </div>
                </div>
            </div>

            {/* Payment Information */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Subtotal:</span>
                                <span>${order.subtotalAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Tax:</span>
                                <span>${order.taxAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Shipping:</span>
                                <span>${order.shippingAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between font-semibold text-lg border-t pt-3">
                                <span>Total:</span>
                                <span>${order.totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className="space-y-2">
                            <div>
                                <span className="text-sm text-gray-500">Payment Status:</span>
                                <p className="font-medium">{order.paymentStatus}</p>
                            </div>
                            {order.paymentIntentId && (
                                <div>
                                    <span className="text-sm text-gray-500">Payment Intent ID:</span>
                                    <p className="font-mono text-sm">{order.paymentIntentId}</p>
                                </div>
                            )}
                            {order.trackingNumber && (
                                <div>
                                    <span className="text-sm text-gray-500">Tracking Number:</span>
                                    <p className="font-mono text-sm">{order.trackingNumber}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Notes */}
            {order.notes && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">{order.notes}</p>
                </div>
            )}
        </div>
    );
}

// Items Tab Component
function ItemsTab({ items }: { items: OrderItem[] }) {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Order Items ({items.length})</h3>

            <div className="space-y-4">
                {items.map((item) => (
                    <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start space-x-4">
                            {/* Product Image */}
                            <div className="flex-shrink-0">
                                {item.product.images && item.product.images.length > 0 ? (
                                    <img
                                        src={item.product.images[0]}
                                        alt={item.product.name}
                                        className="w-16 h-16 object-cover rounded-lg"
                                    />
                                ) : (
                                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                                        <span className="text-gray-400 text-xs">No Image</span>
                                    </div>
                                )}
                            </div>

                            {/* Product Details */}
                            <div className="flex-1 min-w-0">
                                <h4 className="text-lg font-medium text-gray-900 truncate">
                                    {item.product.name}
                                </h4>
                                <p className="text-sm text-gray-500 mb-2">
                                    Category: {item.product.category}
                                </p>

                                <div className="flex flex-wrap gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-500">Quantity:</span>
                                        <span className="ml-1 font-medium">{item.quantity}</span>
                                    </div>
                                    {item.size && (
                                        <div>
                                            <span className="text-gray-500">Size:</span>
                                            <span className="ml-1 font-medium">{item.size}</span>
                                        </div>
                                    )}
                                    {item.color && (
                                        <div>
                                            <span className="text-gray-500">Color:</span>
                                            <span className="ml-1 font-medium">{item.color}</span>
                                        </div>
                                    )}
                                    <div>
                                        <span className="text-gray-500">Unit Price:</span>
                                        <span className="ml-1 font-medium">${item.unitPrice.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Price */}
                            <div className="flex-shrink-0 text-right">
                                <p className="text-lg font-semibold text-gray-900">
                                    ${item.totalPrice.toFixed(2)}
                                </p>
                                <p className="text-sm text-gray-500">
                                    ${item.unitPrice.toFixed(2)} × {item.quantity}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Items Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Items:</span>
                    <span className="font-semibold">{items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-semibold">${items.reduce((sum, item) => sum + item.totalPrice, 0).toFixed(2)}</span>
                </div>
            </div>
        </div>
    );
}

// Customer Tab Component
function CustomerTab({ order }: { order: OrderDetail }) {
    const formatAddress = (address: any) => {
        if (!address) return 'No address provided';

        return `${address.firstName} ${address.lastName}
${address.company ? address.company + '\n' : ''}${address.address1}
${address.address2 ? address.address2 + '\n' : ''}${address.city}, ${address.state} ${address.postalCode}
${address.country}${address.phone ? '\nPhone: ' + address.phone : ''}`;
    };

    return (
        <div className="space-y-6">
            {/* Customer Information */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <div className="space-y-3">
                            <div>
                                <span className="text-sm text-gray-500">Name:</span>
                                <p className="font-medium">{order.customerName}</p>
                            </div>
                            <div>
                                <span className="text-sm text-gray-500">Email:</span>
                                <p className="font-medium">{order.customerEmail}</p>
                            </div>
                            {order.customerPhone && (
                                <div>
                                    <span className="text-sm text-gray-500">Phone:</span>
                                    <p className="font-medium">{order.customerPhone}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                        {formatAddress(order.shippingAddress)}
                    </pre>
                </div>
            </div>

            {/* Billing Address */}
            {order.billingAddress && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Billing Address</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                        <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                            {formatAddress(order.billingAddress)}
                        </pre>
                    </div>
                </div>
            )}
        </div>
    );
}

// Timeline Tab Component
function TimelineTab({ statusHistory }: { statusHistory: OrderStatusHistoryItem[] }) {
    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'confirmed':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'processing':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'shipped':
                return 'bg-indigo-100 text-indigo-800 border-indigo-200';
            case 'delivered':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'cancelled':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'refunded':
                return 'bg-gray-100 text-gray-800 border-gray-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const sortedHistory = [...statusHistory].sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Order Timeline</h3>

            {sortedHistory.length === 0 ? (
                <div className="text-center py-8">
                    <p className="text-gray-500">No status history available</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {sortedHistory.map((event, index) => (
                        <div key={event.id} className="relative">
                            {/* Timeline line */}
                            {index < sortedHistory.length - 1 && (
                                <div className="absolute left-4 top-8 w-0.5 h-16 bg-gray-200"></div>
                            )}

                            <div className="flex items-start space-x-4">
                                {/* Timeline dot */}
                                <div className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center ${getStatusColor(event.status)}`}>
                                    <div className="w-2 h-2 rounded-full bg-current"></div>
                                </div>

                                {/* Event content */}
                                <div className="flex-1 bg-white border border-gray-200 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <Badge className={getStatusColor(event.status)}>
                                            {event.status}
                                        </Badge>
                                        <span className="text-sm text-gray-500">
                                            {new Date(event.createdAt).toLocaleString()}
                                        </span>
                                    </div>

                                    {event.notes && (
                                        <p className="text-gray-700 mb-2">{event.notes}</p>
                                    )}

                                    {event.changedBy && (
                                        <p className="text-sm text-gray-500">
                                            Changed by: {event.changedBy}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Helper function for status colors (moved outside component to avoid redefinition)
function getStatusColor(status: string) {
    switch (status.toLowerCase()) {
        case 'pending':
            return 'bg-yellow-100 text-yellow-800';
        case 'confirmed':
            return 'bg-blue-100 text-blue-800';
        case 'processing':
            return 'bg-purple-100 text-purple-800';
        case 'shipped':
            return 'bg-indigo-100 text-indigo-800';
        case 'delivered':
            return 'bg-green-100 text-green-800';
        case 'cancelled':
            return 'bg-red-100 text-red-800';
        case 'refunded':
            return 'bg-gray-100 text-gray-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

// Status Update Dropdown Component
interface StatusUpdateDropdownProps {
    currentStatus: string;
    onStatusUpdate: (status: string, notes?: string) => void;
    loading: boolean;
}

function StatusUpdateDropdown({ currentStatus, onStatusUpdate, loading }: StatusUpdateDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [notes, setNotes] = useState('');
    const [showNotesInput, setShowNotesInput] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('');

    const statusOptions = [
        { value: 'PENDING', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
        { value: 'CONFIRMED', label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
        { value: 'PROCESSING', label: 'Processing', color: 'bg-purple-100 text-purple-800' },
        { value: 'SHIPPED', label: 'Shipped', color: 'bg-indigo-100 text-indigo-800' },
        { value: 'DELIVERED', label: 'Delivered', color: 'bg-green-100 text-green-800' },
        { value: 'CANCELLED', label: 'Cancelled', color: 'bg-red-100 text-red-800' },
        { value: 'REFUNDED', label: 'Refunded', color: 'bg-gray-100 text-gray-800' },
    ];

    const handleStatusSelect = (status: string) => {
        if (status === currentStatus) {
            setIsOpen(false);
            return;
        }

        setSelectedStatus(status);

        // Show notes input for certain status changes
        if (['CANCELLED', 'REFUNDED'].includes(status)) {
            setShowNotesInput(true);
        } else {
            onStatusUpdate(status);
            setIsOpen(false);
        }
    };

    const handleSubmitWithNotes = () => {
        onStatusUpdate(selectedStatus, notes);
        setIsOpen(false);
        setShowNotesInput(false);
        setNotes('');
        setSelectedStatus('');
    };

    const handleCancel = () => {
        setIsOpen(false);
        setShowNotesInput(false);
        setNotes('');
        setSelectedStatus('');
    };

    return (
        <div className="relative">
            <Button
                onClick={() => setIsOpen(!isOpen)}
                disabled={loading}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white"
            >
                {loading ? 'Updating...' : 'Update Status'}
            </Button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                    {!showNotesInput ? (
                        <div className="p-2">
                            <div className="text-sm font-medium text-gray-700 px-3 py-2 border-b">
                                Change Status
                            </div>
                            {statusOptions.map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => handleStatusSelect(option.value)}
                                    disabled={option.value === currentStatus}
                                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center justify-between ${option.value === currentStatus ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}
                                >
                                    <span>{option.label}</span>
                                    {option.value === currentStatus && (
                                        <span className="text-xs text-gray-500">(Current)</span>
                                    )}
                                </button>
                            ))}
                            <div className="border-t pt-2">
                                <button
                                    onClick={handleCancel}
                                    className="w-full text-left px-3 py-2 text-sm text-gray-500 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="p-4">
                            <div className="text-sm font-medium text-gray-700 mb-3">
                                Add notes for status change to {selectedStatus}:
                            </div>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Enter reason or notes..."
                                className="w-full p-2 border border-gray-300 rounded-md text-sm resize-none"
                                rows={3}
                            />
                            <div className="flex justify-end space-x-2 mt-3">
                                <Button
                                    onClick={handleCancel}
                                    variant="outline"
                                    size="sm"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleSubmitWithNotes}
                                    size="sm"
                                    className="bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                                >
                                    Update
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
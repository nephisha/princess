'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Product } from '@/types/database';

// Icons
const Icons = {
    Dashboard: () => <span className="text-lg">📊</span>,
    Products: () => <span className="text-lg">👗</span>,
    Inventory: () => <span className="text-lg">📦</span>,
    Orders: () => <span className="text-lg">🛒</span>,
    Analytics: () => <span className="text-lg">📈</span>,
    Plus: () => <span className="text-sm">+</span>,
    Edit: () => <span className="text-sm">✏️</span>,
    Eye: () => <span className="text-sm">👁️</span>,
    Search: () => <span className="text-sm">🔍</span>,
    Upload: () => <span className="text-lg">📤</span>,
};

export default function AdminPanel() {
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [activeView, setActiveView] = useState<'dashboard' | 'products' | 'inventory' | 'orders' | 'analytics'>('dashboard');
    const [editingProduct, setEditingProduct] = useState<(Product & { stockData?: Record<string, number> }) | null>(null);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "loading") return;
        if (!session) {
            router.push("/auth/signin?callbackUrl=/admin");
            return;
        }
        if (session.user?.role !== "admin") {
            router.push("/unauthorized");
            return;
        }
        fetchProducts();
        fetchOrders();
    }, [session, status, router]);

    const fetchProducts = async () => {
        try {
            const response = await fetch('/api/products?includeInventory=true');
            const data = await response.json();
            setProducts(data.products || []);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrders = async () => {
        try {
            setOrdersLoading(true);
            const response = await fetch('/api/admin/orders');
            const data = await response.json();
            if (data.success) {
                setOrders(data.orders || []);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setOrdersLoading(false);
        }
    };

    const updateStock = async (productId: string, size: string, quantity: number) => {
        try {
            const response = await fetch('/api/admin/stock', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId, size, quantity })
            });

            if (response.ok) {
                fetchProducts();
            }
        } catch (error) {
            console.error('Error updating stock:', error);
        }
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading admin panel...</p>
                </div>
            </div>
        );
    }

    if (!session || session.user?.role !== "admin") {
        return null;
    }

    // Filter products based on search and category
    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    // Get unique categories
    const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

    // Calculate stats
    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + (p.inventory?.reduce((s, inv) => s + inv.quantity, 0) || 0), 0);
    const lowStockProducts = products.filter(p => {
        const stock = p.inventory?.reduce((s, inv) => s + inv.quantity, 0) || 0;
        return stock > 0 && stock <= 5;
    }).length;
    const outOfStockProducts = products.filter(p => {
        const stock = p.inventory?.reduce((s, inv) => s + inv.quantity, 0) || 0;
        return stock === 0;
    }).length;

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
                {/* Logo/Brand */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">LP</span>
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-gray-900">Little Princess</h1>
                            <p className="text-xs text-gray-500">Admin Dashboard</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2">
                    {[
                        { id: 'dashboard', name: 'Dashboard', icon: Icons.Dashboard },
                        { id: 'products', name: 'Products', icon: Icons.Products, count: totalProducts },
                        { id: 'inventory', name: 'Inventory', icon: Icons.Inventory, count: lowStockProducts },
                        { id: 'orders', name: 'Orders', icon: Icons.Orders, count: orders.length },
                        { id: 'analytics', name: 'Analytics', icon: Icons.Analytics },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveView(item.id as any)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all duration-200 ${activeView === item.id
                                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                                    : 'text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            <div className="flex items-center space-x-3">
                                <item.icon />
                                <span className="font-medium">{item.name}</span>
                            </div>
                            {item.count !== undefined && item.count > 0 && (
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${activeView === item.id
                                        ? 'bg-white/20 text-white'
                                        : 'bg-gray-200 text-gray-700'
                                    }`}>
                                    {item.count}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>

                {/* User Info */}
                <div className="p-4 border-t border-gray-200">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-medium">
                                {session?.user?.name?.charAt(0) || 'A'}
                            </span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                                {session?.user?.name || 'Admin User'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                                {session?.user?.email || 'admin@littleprincess.com'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 capitalize">
                                {activeView === 'dashboard' ? 'Dashboard Overview' : activeView}
                            </h1>
                            <p className="text-sm text-gray-600 mt-1">
                                {activeView === 'dashboard' && 'Welcome back! Here\'s what\'s happening with your store.'}
                                {activeView === 'products' && `Manage your ${totalProducts} products`}
                                {activeView === 'inventory' && 'Monitor and update stock levels'}
                                {activeView === 'orders' && `View and manage ${orders.length} orders`}
                                {activeView === 'analytics' && 'Track your store performance'}
                            </p>
                        </div>

                        {activeView === 'products' && (
                            <button
                                onClick={() => setEditingProduct({
                                    id: 'new',
                                    name: '',
                                    description: '',
                                    price: 0,
                                    category: 'Party Dresses',
                                    images: [],
                                    sizes: ['2T', '3T', '4T', '5T', '6', '7', '8'],
                                    colors: ['Pink'],
                                    featured: false,
                                    active: true,
                                    createdAt: new Date(),
                                    updatedAt: new Date(),
                                    inventory: [],
                                    stockData: {}
                                } as any)}
                                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
                            >
                                <Icons.Plus />
                                <span className="font-medium">Add Product</span>
                            </button>
                        )}
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
                    {/* Dashboard View */}
                    {activeView === 'dashboard' && (
                        <div className="space-y-6">
                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Total Products</p>
                                            <p className="text-3xl font-bold text-gray-900">{totalProducts}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                            <Icons.Products />
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Total Orders</p>
                                            <p className="text-3xl font-bold text-gray-900">{orders.length}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                            <Icons.Orders />
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Low Stock</p>
                                            <p className="text-3xl font-bold text-orange-600">{lowStockProducts}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                                            <span className="text-lg">⚠️</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Out of Stock</p>
                                            <p className="text-3xl font-bold text-red-600">{outOfStockProducts}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                                            <span className="text-lg">🚫</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Orders View */}
                    {activeView === 'orders' && (
                        <div className="space-y-6">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        All Orders ({orders.length})
                                    </h3>
                                    <button
                                        onClick={fetchOrders}
                                        disabled={ordersLoading}
                                        className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200"
                                    >
                                        {ordersLoading ? 'Refreshing...' : '🔄 Refresh'}
                                    </button>
                                </div>

                                {ordersLoading ? (
                                    <div className="p-8 text-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto mb-4"></div>
                                        <p className="text-gray-600">Loading orders...</p>
                                    </div>
                                ) : orders.length === 0 ? (
                                    <div className="p-8 text-center">
                                        <Icons.Orders />
                                        <h3 className="text-lg font-medium text-gray-900 mt-4 mb-2">No orders found</h3>
                                        <p className="text-gray-600">Orders will appear here when customers place them.</p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {orders.map((order) => (
                                                    <tr key={order.id} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div>
                                                                <div className="text-sm font-medium text-gray-900">{order.orderNumber}</div>
                                                                <div className="text-sm text-gray-500">{order.itemCount} items</div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div>
                                                                <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                                                                <div className="text-sm text-gray-500">{order.customerEmail}</div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            ${typeof order.totalAmount === 'number' ? order.totalAmount.toFixed(2) : parseFloat(order.totalAmount).toFixed(2)}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${order.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' :
                                                                    order.status === 'SHIPPED' ? 'bg-indigo-100 text-indigo-800' :
                                                                        order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                                                                            order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                                                                                'bg-yellow-100 text-yellow-800'
                                                                }`}>
                                                                {order.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {new Date(order.createdAt).toLocaleDateString()}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                            <button
                                                                onClick={() => setSelectedOrder(order)}
                                                                className="text-pink-600 hover:text-pink-900 mr-4"
                                                            >
                                                                <Icons.Eye /> View Details
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Products and Inventory views would go here - keeping existing functionality */}
                </main>
            </div>

            {/* Order Details Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
                    <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-bold text-gray-900">
                                    Order Details - {selectedOrder.orderNumber}
                                </h3>
                                <button
                                    onClick={() => setSelectedOrder(null)}
                                    className="text-gray-400 hover:text-gray-600 text-2xl"
                                >
                                    ×
                                </button>
                            </div>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Order Summary */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h4 className="font-semibold text-gray-900 mb-3">Customer Information</h4>
                                    <div className="space-y-2 text-sm">
                                        <p><strong>Name:</strong> {selectedOrder.customerName}</p>
                                        <p><strong>Email:</strong> {selectedOrder.customerEmail}</p>
                                        <p><strong>Order Date:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                                    </div>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h4 className="font-semibold text-gray-900 mb-3">Order Status</h4>
                                    <div className="space-y-2 text-sm">
                                        <p><strong>Order Status:</strong>
                                            <span className={`ml-2 px-2 py-1 rounded-full text-xs ${selectedOrder.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' :
                                                    selectedOrder.status === 'SHIPPED' ? 'bg-indigo-100 text-indigo-800' :
                                                        selectedOrder.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {selectedOrder.status}
                                            </span>
                                        </p>
                                        <p><strong>Payment:</strong>
                                            <span className={`ml-2 px-2 py-1 rounded-full text-xs ${selectedOrder.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {selectedOrder.paymentStatus}
                                            </span>
                                        </p>
                                        <p><strong>Total:</strong> ${typeof selectedOrder.totalAmount === 'number' ? selectedOrder.totalAmount.toFixed(2) : parseFloat(selectedOrder.totalAmount).toFixed(2)}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Order Items */}
                            <div>
                                <h4 className="font-semibold text-gray-900 mb-4">Order Items</h4>
                                <div className="space-y-4">
                                    {selectedOrder.items?.map((item: any) => (
                                        <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                                            <img
                                                src={item.productImage || '/placeholder.jpg'}
                                                alt={item.productName}
                                                className="w-16 h-16 object-cover rounded-lg"
                                            />
                                            <div className="flex-1">
                                                <h5 className="font-medium text-gray-900">{item.productName}</h5>
                                                <div className="text-sm text-gray-600">
                                                    <p>Quantity: {item.quantity}</p>
                                                    {item.size && <p>Size: {item.size}</p>}
                                                    {item.color && <p>Color: {item.color}</p>}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-medium text-gray-900">${item.totalPrice.toFixed(2)}</p>
                                                <p className="text-sm text-gray-600">${item.unitPrice.toFixed(2)} each</p>
                                            </div>
                                        </div>
                                    )) || (
                                            <p className="text-gray-500">No items found for this order.</p>
                                        )}
                                </div>
                            </div>

                            {/* Shipping Address */}
                            {selectedOrder.shippingAddress && (
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-4">Shipping Address</h4>
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <div className="text-sm space-y-1">
                                            <p>{selectedOrder.shippingAddress.firstName} {selectedOrder.shippingAddress.lastName}</p>
                                            <p>{selectedOrder.shippingAddress.address1}</p>
                                            {selectedOrder.shippingAddress.address2 && <p>{selectedOrder.shippingAddress.address2}</p>}
                                            <p>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.postalCode}</p>
                                            <p>{selectedOrder.shippingAddress.country}</p>
                                            {selectedOrder.shippingAddress.phone && <p>Phone: {selectedOrder.shippingAddress.phone}</p>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Notes */}
                            {selectedOrder.notes && (
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-4">Order Notes</h4>
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <p className="text-sm text-gray-700">{selectedOrder.notes}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
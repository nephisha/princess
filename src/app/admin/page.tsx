'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Product } from '@/types/database';
import { useToast } from '@/contexts/toast-context';
import OrderDetailModal from '@/components/admin/order-detail-modal';

// Icons (using simple SVG or Unicode)
const Icons = {
  Dashboard: () => <span className="text-lg">📊</span>,
  Products: () => <span className="text-lg">👗</span>,
  Inventory: () => <span className="text-lg">📦</span>,
  Orders: () => <span className="text-lg">🛒</span>,
  Analytics: () => <span className="text-lg">📈</span>,
  Settings: () => <span className="text-lg">⚙️</span>,
  Plus: () => <span className="text-sm">+</span>,
  Edit: () => <span className="text-sm">✏️</span>,
  Eye: () => <span className="text-sm">👁️</span>,
  Search: () => <span className="text-sm">🔍</span>,
  Filter: () => <span className="text-sm">🔽</span>,
  Upload: () => <span className="text-lg">📤</span>,
  Image: () => <span className="text-lg">🖼️</span>,
};

// Inventory Audit Section Component
function InventoryAuditSection() {
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  const fetchAuditLogs = async () => {
    try {
      setAuditLoading(true);
      const response = await fetch('/api/admin/inventory/audit?limit=20');
      const data = await response.json();
      if (data.success) {
        setAuditLogs(data.auditLogs || []);
      }
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getChangeTypeColor = (changeType: string) => {
    switch (changeType) {
      case 'manual': return 'bg-blue-100 text-blue-800';
      case 'sale': return 'bg-red-100 text-red-800';
      case 'return': return 'bg-green-100 text-green-800';
      case 'adjustment': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-6">
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Recent Changes</h3>
          <p className="text-xs text-gray-600 mt-1">Live inventory updates</p>
        </div>
        <button
          onClick={fetchAuditLogs}
          disabled={auditLoading}
          className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs hover:bg-gray-200 transition-colors"
        >
          {auditLoading ? '⟳' : '🔄'}
        </button>
      </div>
      <div className="p-4">
        {auditLoading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500 mx-auto"></div>
            <p className="mt-2 text-xs text-gray-600">Loading...</p>
          </div>
        ) : auditLogs.length > 0 ? (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {auditLogs.slice(0, 10).map((log) => (
              <div key={log.id} className="p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-900 text-sm truncate flex-1">
                    {log.product?.name}
                  </span>
                  <span className={`px-1.5 py-0.5 text-xs rounded-full font-medium ${getChangeTypeColor(log.changeType)}`}>
                    {log.changeType}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Size {log.size}</span>
                  <span className={`font-medium ${log.changeAmount > 0 ? 'text-green-600' : log.changeAmount < 0 ? 'text-red-600' : 'text-gray-600'
                    }`}>
                    {log.previousQuantity} → {log.newQuantity}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {formatDate(log.createdAt)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-500">
            <div className="text-2xl mb-2">📊</div>
            <p className="text-xs">No changes yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'products' | 'inventory' | 'orders' | 'analytics'>('dashboard');
  const [editingProduct, setEditingProduct] = useState<(Product & { stockData?: Record<string, number> }) | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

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
      const response = await fetch('/api/admin/products');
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

  const [stockUpdates, setStockUpdates] = useState<Record<string, { loading: boolean; error?: string; success?: boolean }>>({});
  const [pendingUpdates, setPendingUpdates] = useState<Record<string, number>>({});

  const updateStock = async (productId: string, size: string, quantity: number) => {
    const updateKey = `${productId}-${size}`;

    // Client-side validation
    if (quantity < 0) {
      setStockUpdates(prev => ({
        ...prev,
        [updateKey]: {
          loading: false,
          error: 'Quantity cannot be negative'
        }
      }));
      setTimeout(() => {
        setStockUpdates(prev => {
          const newState = { ...prev };
          delete newState[updateKey];
          return newState;
        });
      }, 3000);
      return;
    }

    if (quantity > 10000) {
      setStockUpdates(prev => ({
        ...prev,
        [updateKey]: {
          loading: false,
          error: 'Quantity cannot exceed 10,000 units'
        }
      }));
      setTimeout(() => {
        setStockUpdates(prev => {
          const newState = { ...prev };
          delete newState[updateKey];
          return newState;
        });
      }, 3000);
      return;
    }

    try {
      // Set loading state
      setStockUpdates(prev => ({
        ...prev,
        [updateKey]: { loading: true }
      }));

      // Store current value for rollback
      const currentProduct = products.find(p => p.id === productId);
      const currentInventory = currentProduct?.inventory?.find(inv => inv.size === size);
      const previousQuantity = currentInventory?.quantity || 0;

      // Optimistic update - immediately update the UI
      setProducts(prevProducts =>
        prevProducts.map(product => {
          if (product.id === productId && product.inventory) {
            const updatedInventory = product.inventory.map(inv =>
              inv.size === size ? { ...inv, quantity } : inv
            );
            return { ...product, inventory: updatedInventory };
          }
          return product;
        })
      );

      const response = await fetch('/api/admin/stock', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          size,
          quantity,
          notes: `Manual inventory update for size ${size} from ${previousQuantity} to ${quantity}`
        })
      });

      const responseData = await response.json();

      if (response.ok) {
        // Success state
        setStockUpdates(prev => ({
          ...prev,
          [updateKey]: { loading: false, success: true }
        }));

        // Clear success indicator after 2 seconds
        setTimeout(() => {
          setStockUpdates(prev => {
            const newState = { ...prev };
            delete newState[updateKey];
            return newState;
          });
        }, 2000);

        // Refresh from server to ensure consistency
        setTimeout(fetchProducts, 100);
      } else {
        throw new Error(responseData.message || 'Failed to update stock');
      }
    } catch (error) {
      console.error('Error updating stock:', error);

      // Rollback optimistic update to previous value
      setProducts(prevProducts =>
        prevProducts.map(product => {
          if (product.id === productId && product.inventory) {
            const updatedInventory = product.inventory.map(inv => {
              if (inv.size === size) {
                const previousValue = pendingUpdates[updateKey];
                return { ...inv, quantity: previousValue !== undefined ? previousValue : inv.quantity };
              }
              return inv;
            });
            return { ...product, inventory: updatedInventory };
          }
          return product;
        })
      );

      // Set error state
      setStockUpdates(prev => ({
        ...prev,
        [updateKey]: {
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to update stock'
        }
      }));

      // Clear error after 5 seconds
      setTimeout(() => {
        setStockUpdates(prev => {
          const newState = { ...prev };
          delete newState[updateKey];
          return newState;
        });
      }, 5000);
    }
  };

  const handleStockInputChange = (productId: string, size: string, value: string) => {
    const quantity = parseInt(value) || 0;
    const updateKey = `${productId}-${size}`;

    // Store the current value before optimistic update
    const currentProduct = products.find(p => p.id === productId);
    const currentInventory = currentProduct?.inventory?.find(inv => inv.size === size);
    if (currentInventory) {
      setPendingUpdates(prev => ({
        ...prev,
        [updateKey]: currentInventory.quantity
      }));
    }

    // Debounce the API call
    const timeoutId = setTimeout(() => {
      updateStock(productId, size, quantity);
    }, 500);

    // Store timeout ID to clear if user types again quickly
    return () => clearTimeout(timeoutId);
  };

  const handleViewOrderDetails = (orderId: string) => {
    setSelectedOrderId(orderId);
    setIsOrderModalOpen(true);
  };

  const handleCloseOrderModal = () => {
    setIsOrderModalOpen(false);
    setSelectedOrderId(null);
  };

  const handleOrderUpdate = (updatedOrder: any) => {
    // Update the order in the orders list
    setOrders(prevOrders =>
      prevOrders.map(order =>
        order.id === updatedOrder.id
          ? { ...order, status: updatedOrder.status, paymentStatus: updatedOrder.paymentStatus }
          : order
      )
    );
  };

  const refreshAllData = async () => {
    await Promise.all([fetchProducts(), fetchOrders()]);
  };

  const toggleProductStatus = async (productId: string, action: 'activate' | 'deactivate' | 'featured' | 'draft') => {
    try {
      const response = await fetch(`/api/admin/products/${productId}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: action === 'draft' ? JSON.stringify({ draft: true }) : undefined,
      });

      if (response.ok) {
        fetchProducts(); // Refresh products to show updated status
      } else {
        console.error(`Failed to ${action} product`);
      }
    } catch (error) {
      console.error(`Error ${action} product:`, error);
    }
  };

  const updateProductStatus = async (productId: string, statusData: { active?: boolean; featured?: boolean; draft?: boolean }) => {
    try {
      const response = await fetch('/api/admin/products/status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: productId, ...statusData }),
      });

      if (response.ok) {
        // Real-time sync - immediately update the product in the local state
        setProducts(prevProducts =>
          prevProducts.map(product =>
            product.id === productId
              ? { ...product, ...statusData }
              : product
          )
        );

        // Also refresh from server to ensure consistency
        setTimeout(fetchProducts, 100);
      } else {
        console.error('Failed to update product status');
      }
    } catch (error) {
      console.error('Error updating product status:', error);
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

  // Filter products based on search, category, and status
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;

    let matchesStatus = true;
    switch (selectedStatus) {
      case 'active':
        matchesStatus = product.active && !product.draft;
        break;
      case 'inactive':
        matchesStatus = !product.active;
        break;
      case 'draft':
        matchesStatus = product.draft;
        break;
      case 'featured':
        matchesStatus = product.featured;
        break;
      case 'all':
      default:
        matchesStatus = true;
    }

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Get unique categories
  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

  // Calculate stats
  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => {
    if (Array.isArray(p.inventory)) {
      return sum + p.inventory.reduce((s, inv) => s + inv.quantity, 0);
    }
    return sum;
  }, 0);

  const lowStockProducts = products.filter(p => {
    let stock = 0;
    if (Array.isArray(p.inventory)) {
      stock = p.inventory.reduce((s, inv) => s + inv.quantity, 0);
    }
    return stock > 0 && stock <= 5;
  }).length;

  const outOfStockProducts = products.filter(p => {
    let stock = 0;
    if (Array.isArray(p.inventory)) {
      stock = p.inventory.reduce((s, inv) => s + inv.quantity, 0);
    }
    return stock === 0;
  }).length;

  // Order stats
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === 'PENDING' || o.status === 'CONFIRMED').length;
  const totalRevenue = orders.reduce((sum, o) => sum + (typeof o.totalAmount === 'number' ? o.totalAmount : parseFloat(o.totalAmount)), 0);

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
            { id: 'orders', name: 'Orders', icon: Icons.Orders },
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
                {activeView === 'orders' && 'View and manage customer orders'}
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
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
                  <div className="mt-4">
                    <span className="text-sm text-green-600 font-medium">+12% from last month</span>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Stock</p>
                      <p className="text-3xl font-bold text-gray-900">{totalStock}</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Icons.Inventory />
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-sm text-green-600 font-medium">Healthy stock levels</span>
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
                  <div className="mt-4">
                    <span className="text-sm text-orange-600 font-medium">Needs attention</span>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Orders</p>
                      <p className="text-3xl font-bold text-blue-600">{totalOrders}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Icons.Orders />
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-sm text-blue-600 font-medium">{pendingOrders} pending</span>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Revenue</p>
                      <p className="text-3xl font-bold text-green-600">${totalRevenue.toFixed(2)}</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <span className="text-lg">💰</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-sm text-green-600 font-medium">Total sales</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <Icons.Plus />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">Add New Product</h3>
                      <p className="text-sm text-gray-600">Create a new dress listing</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setActiveView('products');
                      setEditingProduct({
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
                      } as any);
                    }}
                    className="w-full mt-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white py-2 px-4 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200"
                  >
                    Get Started
                  </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Icons.Inventory />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">Manage Inventory</h3>
                      <p className="text-sm text-gray-600">Update stock levels</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveView('inventory')}
                    className="w-full mt-4 bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"
                  >
                    View Inventory
                  </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Icons.Orders />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">View Orders</h3>
                      <p className="text-sm text-gray-600">Process customer orders</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveView('orders')}
                    className="w-full mt-4 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    View Orders
                  </button>
                </div>
              </div>

              {/* Recent Products */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Products</h3>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.slice(0, 6).map((product) => {
                      const totalStock = Array.isArray(product.inventory)
                        ? product.inventory.reduce((sum, inv) => sum + inv.quantity, 0)
                        : 0;
                      return (
                        <div key={product.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <img
                            src={product.images[0] || '/placeholder.jpg'}
                            alt={product.name}
                            className="w-full h-32 object-cover rounded-lg mb-3"
                          />
                          <h4 className="font-medium text-gray-900 truncate">{product.name}</h4>
                          <p className="text-sm text-gray-600">${product.price}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className={`px-2 py-1 text-xs rounded-full ${totalStock > 10 ? 'bg-green-100 text-green-800' :
                              totalStock > 0 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                              {totalStock} in stock
                            </span>
                            <button
                              onClick={() => setEditingProduct(product)}
                              className="text-pink-600 hover:text-pink-800 text-sm"
                            >
                              <Icons.Edit />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Products View */}
          {activeView === 'products' && (
            <div className="space-y-6">
              {/* Search and Filters */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                  <div className="flex-1 max-w-lg">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Icons.Search />
                      </div>
                      <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-pink-500 focus:border-pink-500"
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-pink-500 focus:border-pink-500"
                    >
                      {categories.map(category => (
                        <option key={category} value={category}>
                          {category === 'all' ? 'All Categories' : category}
                        </option>
                      ))}
                    </select>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-pink-500 focus:border-pink-500"
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="draft">Draft</option>
                      <option value="featured">Featured</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Products Grid */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Products ({filteredProducts.length})
                    </h3>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-gray-400 hover:text-gray-600">
                        <span className="text-sm">⊞</span>
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600">
                        <span className="text-sm">☰</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => {
                      const totalStock = Array.isArray(product.inventory)
                        ? product.inventory.reduce((sum, inv) => sum + inv.quantity, 0)
                        : 0;
                      return (
                        <div key={product.id} className="group border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-200">
                          <div className="relative">
                            <img
                              src={product.images[0] || '/placeholder.jpg'}
                              alt={product.name}
                              className={`w-full h-48 object-cover ${!product.active ? 'opacity-50 grayscale' : ''}`}
                            />
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1">
                              <button
                                onClick={() => setEditingProduct(product)}
                                className="bg-white rounded-full p-2 shadow-lg hover:bg-gray-50"
                                title="Edit Product"
                              >
                                <Icons.Edit />
                              </button>
                              <button
                                onClick={() => toggleProductStatus(product.id, product.featured ? 'featured' : 'featured')}
                                className={`rounded-full p-2 shadow-lg ${product.featured ? 'bg-yellow-500 text-white' : 'bg-white hover:bg-gray-50'}`}
                                title={product.featured ? 'Remove from Featured' : 'Mark as Featured'}
                              >
                                ⭐
                              </button>
                            </div>

                            {/* Status badges */}
                            <div className="absolute top-2 left-2 flex flex-col space-y-1">
                              {product.featured && (
                                <span className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-2 py-1 rounded-full text-xs font-medium">
                                  ⭐ Featured
                                </span>
                              )}
                              {product.draft && (
                                <span className="bg-gray-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                                  📝 Draft
                                </span>
                              )}
                              {!product.active && (
                                <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                                  ❌ Inactive
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="p-4">
                            <h4 className="font-semibold text-gray-900 truncate">{product.name}</h4>
                            <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-lg font-bold text-gray-900">${product.price}</span>
                              <span className={`px-2 py-1 text-xs rounded-full font-medium ${totalStock > 10 ? 'bg-green-100 text-green-800' :
                                totalStock > 0 ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                {totalStock} stock
                              </span>
                            </div>

                            {/* Status controls */}
                            <div className="flex items-center justify-between space-x-2">
                              <div className="flex space-x-1">
                                {product.active ? (
                                  <button
                                    onClick={() => toggleProductStatus(product.id, 'deactivate')}
                                    className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                                    title="Deactivate Product"
                                  >
                                    Deactivate
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => toggleProductStatus(product.id, 'activate')}
                                    className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                                    title="Activate Product"
                                  >
                                    Activate
                                  </button>
                                )}

                                {product.draft ? (
                                  <button
                                    onClick={() => updateProductStatus(product.id, { draft: false, active: true })}
                                    className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                                    title="Publish Draft"
                                  >
                                    Publish
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => toggleProductStatus(product.id, 'draft')}
                                    className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                                    title="Set as Draft"
                                  >
                                    Draft
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Inventory View */}
          {activeView === 'inventory' && (
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
              {/* Main Inventory Management - Takes 3/4 of the space */}
              <div className="xl:col-span-3 space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                  <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Stock Management</h3>
                      <p className="text-sm text-gray-600 mt-1">Update inventory levels for all products</p>
                    </div>
                    <button
                      onClick={refreshAllData}
                      disabled={loading}
                      className="bg-gradient-to-r from-green-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-blue-700 transition-all duration-200"
                    >
                      {loading ? 'Refreshing...' : '🔄 Refresh Data'}
                    </button>
                  </div>
                  <div className="p-6 space-y-6">
                    {products.map((product) => (
                      <div key={product.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center mb-6">
                          <img
                            src={product.images[0] || '/placeholder.jpg'}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg mr-4"
                          />
                          <div className="flex-1">
                            <h4 className="text-lg font-semibold text-gray-900">{product.name}</h4>
                            <p className="text-sm text-gray-600">{product.category} • ${product.price}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">Total Stock</p>
                            <p className="text-2xl font-bold text-gray-900">
                              {Array.isArray(product.inventory)
                                ? product.inventory.reduce((sum, inv) => sum + inv.quantity, 0)
                                : 0}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                          {Array.isArray(product.inventory) ? product.inventory.map((inv) => {
                            const updateKey = `${product.id}-${inv.size}`;
                            const updateState = stockUpdates[updateKey];
                            const isLoading = updateState?.loading;
                            const hasError = updateState?.error;
                            const hasSuccess = updateState?.success;

                            return (
                              <div key={inv.size} className="text-center">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Size {inv.size}
                                </label>
                                <div className="relative">
                                  <input
                                    type="number"
                                    min="0"
                                    value={inv.quantity}
                                    onChange={(e) => {
                                      const newValue = e.target.value;
                                      // Update local state immediately for responsive UI
                                      setProducts(prevProducts =>
                                        prevProducts.map(product => {
                                          if (product.id === product.id && product.inventory) {
                                            const updatedInventory = product.inventory.map(inventory =>
                                              inventory.size === inv.size ? { ...inventory, quantity: parseInt(newValue) || 0 } : inventory
                                            );
                                            return { ...product, inventory: updatedInventory };
                                          }
                                          return product;
                                        })
                                      );
                                      // Debounced API call
                                      handleStockInputChange(product.id, inv.size, newValue);
                                    }}
                                    disabled={isLoading}
                                    className={`w-full px-3 py-2 text-center border rounded-lg focus:ring-2 focus:ring-offset-2 transition-all duration-200 ${hasError
                                      ? 'border-red-300 focus:ring-red-500 focus:border-red-500 bg-red-50'
                                      : hasSuccess
                                        ? 'border-green-300 focus:ring-green-500 focus:border-green-500 bg-green-50'
                                        : 'border-gray-300 focus:ring-pink-500 focus:border-pink-500'
                                      } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                  />
                                  {isLoading && (
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-pink-500"></div>
                                    </div>
                                  )}
                                  {hasSuccess && (
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                      <span className="text-green-500 text-sm">✓</span>
                                    </div>
                                  )}
                                  {hasError && (
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                      <span className="text-red-500 text-sm">✗</span>
                                    </div>
                                  )}
                                </div>
                                <div className="mt-1 min-h-[2rem]">
                                  {hasError ? (
                                    <p className="text-xs text-red-600 break-words">
                                      {updateState.error}
                                    </p>
                                  ) : (
                                    <p className={`text-xs mt-1 ${inv.quantity > 10 ? 'text-green-600' :
                                      inv.quantity > 0 ? 'text-yellow-600' :
                                        'text-red-600'
                                      }`}>
                                      {inv.quantity > 10 ? 'In Stock' : inv.quantity > 0 ? 'Low Stock' : 'Out of Stock'}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          }) : (
                            <div className="col-span-full text-center py-8 text-gray-500">
                              No inventory data available
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar - Recent Inventory Changes - Takes 1/4 of the space */}
              <div className="xl:col-span-1">
                <InventoryAuditSection />
              </div>
            </div>
          )}

          {/* Orders View */}
          {activeView === 'orders' && (
            <div className="space-y-6">
              {/* Orders Header with Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span className="text-blue-600 text-lg">📋</span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Orders</p>
                      <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <span className="text-yellow-600 text-lg">⏳</span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Pending</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {orders.filter(o => o.status === 'PENDING' || o.status === 'CONFIRMED').length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                        <span className="text-green-600 text-lg">✅</span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Completed</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {orders.filter(o => o.status === 'DELIVERED').length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        <span className="text-purple-600 text-lg">💰</span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Revenue</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ${orders.reduce((sum, o) => sum + (typeof o.totalAmount === 'number' ? o.totalAmount : parseFloat(o.totalAmount)), 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Orders Management Header */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Order Management
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      View and manage all customer orders
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => router.push('/admin/orders')}
                      className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 flex items-center space-x-2"
                    >
                      <span>📋</span>
                      <span>Full Orders Page</span>
                    </button>
                    <button
                      onClick={fetchOrders}
                      disabled={ordersLoading}
                      className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200"
                    >
                      {ordersLoading ? 'Refreshing...' : '🔄 Refresh'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Orders List */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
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
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {orders.map((order) => (
                          <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <button
                                  onClick={() => handleViewOrderDetails(order.id)}
                                  className="text-sm font-medium text-pink-600 hover:text-pink-800 hover:underline cursor-pointer"
                                >
                                  {order.orderNumber}
                                </button>
                                <div className="text-sm text-gray-500">{order.id.slice(0, 8)}...</div>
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
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                {order.paymentStatus}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {order.itemCount} items
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleViewOrderDetails(order.id)}
                                  className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-3 py-1 rounded-lg text-xs hover:from-pink-600 hover:to-purple-700 transition-all duration-200 flex items-center space-x-1"
                                >
                                  <span>👁️</span>
                                  <span>View Details</span>
                                </button>
                              </div>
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

          {/* Analytics View */}
          {activeView === 'analytics' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
                <Icons.Analytics />
                <h3 className="text-xl font-semibold text-gray-900 mt-4">Analytics Dashboard</h3>
                <p className="text-gray-600 mt-2">Analytics and reporting features coming soon!</p>
                <p className="text-sm text-gray-500 mt-4">
                  Track sales performance, popular products, customer insights, and revenue trends.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-900">
                  {editingProduct.id === 'new' ? '✨ Add New Product' : '✏️ Edit Product'}
                </h3>
                <button
                  onClick={() => setEditingProduct(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 space-y-8">
              {/* Image Upload Section */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-4">Product Images</label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-pink-400 transition-colors bg-gray-50">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.length > 0) {
                        const formData = new FormData();
                        files.forEach(file => formData.append('images', file));

                        try {
                          const response = await fetch('/api/admin/upload-images', {
                            method: 'POST',
                            body: formData
                          });
                          const data = await response.json();
                          if (data.success) {
                            setEditingProduct({
                              ...editingProduct,
                              images: [...editingProduct.images, ...data.imageUrls]
                            });
                          }
                        } catch (error) {
                          console.error('Error uploading images:', error);
                          showToast('Error uploading images. Please try again.', 'error');
                        }
                      }
                    }}
                    className="hidden"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <div className="text-gray-600">
                      <Icons.Upload />
                      <p className="text-lg font-medium mt-2">Click to upload images</p>
                      <p className="text-sm text-gray-500 mt-1">PNG, JPG, JPEG up to 10MB each</p>
                    </div>
                  </label>
                </div>

                {/* Image Preview */}
                {editingProduct.images.length > 0 && (
                  <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {editingProduct.images.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image}
                          alt={`Product ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border"
                        />
                        <button
                          onClick={() => {
                            const newImages = editingProduct.images.filter((_, i) => i !== index);
                            setEditingProduct({ ...editingProduct, images: newImages });
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Product Name *</label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    placeholder="e.g., Princess Pink Dress"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })}
                    placeholder="29.99"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Description</label>
                <textarea
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  placeholder="Beautiful princess dress perfect for special occasions..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Category</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  >
                    <option value="Party Dresses">🎉 Party Dresses</option>
                    <option value="Casual Dresses">👕 Casual Dresses</option>
                    <option value="Formal Dresses">👗 Formal Dresses</option>
                    <option value="Summer Dresses">☀️ Summer Dresses</option>
                    <option value="Princess Dresses">👑 Princess Dresses</option>
                  </select>
                </div>

                <div className="flex items-center justify-center">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.featured}
                      onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                    />
                    <span className="text-sm font-semibold text-gray-900">⭐ Featured Product</span>
                  </label>
                </div>
              </div>

              {/* Stock Management for New Products */}
              {editingProduct.id === 'new' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-4">Initial Stock Quantities</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    {['2T', '3T', '4T', '5T', '6', '7', '8'].map((size) => (
                      <div key={size} className="text-center">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Size {size}</label>
                        <input
                          type="number"
                          min="0"
                          defaultValue="5"
                          className="w-full px-3 py-2 text-center border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                          onChange={(e) => {
                            const quantity = parseInt(e.target.value) || 0;
                            if (!editingProduct.stockData) editingProduct.stockData = {};
                            editingProduct.stockData[size] = quantity;
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 rounded-b-2xl">
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => setEditingProduct(null)}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    try {
                      if (!editingProduct.name || editingProduct.price <= 0) {
                        showToast('Please fill in all required fields (Name and Price)', 'error');
                        return;
                      }

                      if (editingProduct.images.length === 0) {
                        showToast('Please upload at least one product image', 'error');
                        return;
                      }

                      const isNew = editingProduct.id === 'new';
                      const method = isNew ? 'POST' : 'PUT';
                      const productData = { ...editingProduct };

                      // Remove temporary fields
                      delete productData.stockData;
                      if (isNew) delete (productData as any).id;

                      const response = await fetch('/api/admin/products', {
                        method,
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(productData)
                      });

                      const result = await response.json();

                      if (response.ok) {
                        // If new product, also set initial stock
                        if (isNew && editingProduct.stockData) {
                          const productId = result.product.id;
                          for (const [size, quantity] of Object.entries(editingProduct.stockData)) {
                            await fetch('/api/admin/stock', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ productId, size, quantity })
                            });
                          }
                        }

                        fetchProducts();
                        setEditingProduct(null);
                        showToast(isNew ? 'Product added successfully! 🎉' : 'Product updated successfully! ✅', 'success');
                      } else {
                        showToast(`Error: ${result.error || 'Failed to save product'}`, 'error');
                      }
                    } catch (error) {
                      console.error('Error saving product:', error);
                      showToast('Error saving product. Please try again.', 'error');
                    }
                  }}
                  className="px-8 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg"
                >
                  {editingProduct.id === 'new' ? '✨ Add Product' : '💾 Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrderId && (
        <OrderDetailModal
          orderId={selectedOrderId}
          isOpen={isOrderModalOpen}
          onClose={handleCloseOrderModal}
          onOrderUpdate={handleOrderUpdate}
        />
      )}
    </div>
  );
}
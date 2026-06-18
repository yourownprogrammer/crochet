'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { 
  ShoppingBag, Tag, MessageSquare, Settings, ShieldAlert, 
  Layers, Activity, Plus, Trash2, Edit2, Check, ExternalLink,
  DollarSign, Package, Gift, CheckCircle, Clock, Ban
} from 'lucide-react';

// Interfaces mapping database schemas
interface CategoryType {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
}

interface ProductType {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number; // cents
  discountPrice: number | null; // cents
  mainImage: string;
  stockStatus: string;
  makingStatus: string;
  colors: string; // JSON
  sizes: string; // JSON
  material: string;
  makingTime: string;
  deliveryTime: string;
  careInstructions: string;
  isFeatured: boolean;
  isActive: boolean;
  categoryId: string;
  category?: CategoryType;
}

interface OrderItemType {
  id: string;
  name: string;
  price: number;
  color: string;
  size: string;
  quantity: number;
}

interface OrderType {
  id: string;
  orderNumber: string;
  email: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  subtotal: number;
  discount: number;
  total: number;
  status: string;
  paymentMethod: string;
  createdAt: Date;
  items: OrderItemType[];
}

interface CustomRequestType {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  productType: string;
  preferredColor: string;
  size: string;
  budgetRange: string;
  deliveryLocation: string;
  requiredDate: Date;
  message: string;
  referenceImageUrl: string | null;
  status: string;
  createdAt: Date;
}

interface MessageType {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

interface LogType {
  id: string;
  action: string;
  details: string | null;
  createdAt: Date;
  user?: { name: string; email: string } | null;
}

interface SettingType {
  id: string;
  key: string;
  value: string;
}

interface AdminDashboardProps {
  stats: {
    totalSales: number;
    pendingOrders: number;
    completedOrders: number;
    totalProducts: number;
    customRequests: number;
    monthlyRevenue: number;
  };
  products: ProductType[];
  categories: CategoryType[];
  orders: OrderType[];
  customRequests: CustomRequestType[];
  messages: MessageType[];
  settings: SettingType[];
  logs: LogType[];
}

export default function AdminDashboard({
  stats,
  products: initialProducts,
  categories: initialCategories,
  orders: initialOrders,
  customRequests: initialCustomRequests,
  messages: initialMessages,
  settings: initialSettings,
  logs: initialLogs
}: AdminDashboardProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'categories' | 'orders' | 'custom' | 'messages' | 'settings' | 'logs'>('overview');

  // Active state lists
  const [productList, setProductList] = useState<ProductType[]>(initialProducts);
  const [categoryList, setCategoryList] = useState<CategoryType[]>(initialCategories);
  const [orderList, setOrderList] = useState<OrderType[]>(initialOrders);
  const [customList, setCustomList] = useState<CustomRequestType[]>(initialCustomRequests);
  const [messageList, setMessageList] = useState<MessageType[]>(initialMessages);
  const [settingList, setSettingList] = useState<SettingType[]>(initialSettings);
  const [logList, setLogList] = useState<LogType[]>(initialLogs);

  // Status/Error notifications
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modals management
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<ProductType> | null>(null);
  const [currentCategory, setCurrentCategory] = useState<Partial<CategoryType> | null>(null);

  // Settings local state
  const getSettingValue = (key: string) => settingList.find(s => s.key === key)?.value || '';
  const [whatsappNumber, setWhatsappNumber] = useState(getSettingValue('whatsapp_number'));
  const [shippingRate, setShippingRate] = useState((parseFloat(getSettingValue('shipping_flat_rate') || '0') / 100).toString());

  const showNotification = (msg: string, type: 'success' | 'error') => {
    if (type === 'success') {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  // --- Products CRUD Actions ---
  const handleOpenProductModal = (product?: ProductType) => {
    if (product) {
      // Edit mode
      setCurrentProduct({
        ...product,
        price: product.price / 100, // convert to dollars for input
        discountPrice: product.discountPrice ? product.discountPrice / 100 : null,
        colors: JSON.parse(product.colors || '[]').join(', '),
        sizes: JSON.parse(product.sizes || '[]').join(', ')
      });
    } else {
      // Create mode
      setCurrentProduct({
        name: '',
        slug: '',
        categoryId: categoryList[0]?.id || '',
        description: '',
        price: 0,
        discountPrice: null,
        mainImage: '/assets/prod-tote.svg',
        stockStatus: 'IN_STOCK',
        makingStatus: 'MADE_TO_ORDER',
        colors: 'Cream, Oatmeal, Sage',
        sizes: 'One Size',
        material: '100% Organic Cotton',
        makingTime: '3-5 days',
        deliveryTime: '2-4 business days',
        careInstructions: 'Hand wash gently cold, lay flat to dry.',
        isFeatured: false,
        isActive: true
      });
    }
    setProductModalOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct) return;
    setLoading(true);

    try {
      const isEdit = !!currentProduct.id;
      const url = '/api/admin/products';
      const method = isEdit ? 'PUT' : 'POST';

      // Re-format colors and sizes into array format for JSON mapping
      const colorsArr = typeof currentProduct.colors === 'string'
        ? currentProduct.colors.split(',').map((c: string) => c.trim()).filter(Boolean)
        : [];
      const sizesArr = typeof currentProduct.sizes === 'string'
        ? currentProduct.sizes.split(',').map((s: string) => s.trim()).filter(Boolean)
        : [];

      const payload = {
        ...currentProduct,
        colors: colorsArr,
        sizes: sizesArr,
        price: currentProduct.price, // Will be parsed as decimal on server
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Operation failed.');

      // Refresh list
      const fetchRes = await fetch('/api/admin/products');
      const fetchData = await fetchRes.json();
      if (fetchData.success) {
        setProductList(fetchData.products);
      }

      setProductModalOpen(false);
      setCurrentProduct(null);
      showNotification(`Product ${isEdit ? 'updated' : 'created'} successfully!`, 'success');
    } catch (err: any) {
      showNotification(err.message || 'Operation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProductDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete product.');

      setProductList(prev => prev.filter(p => p.id !== id));
      showNotification('Product deleted successfully.', 'success');
    } catch (err: any) {
      showNotification(err.message || 'Failed to delete product', 'error');
    }
  };

  // --- Categories CRUD Actions ---
  const handleOpenCategoryModal = (category?: CategoryType) => {
    if (category) {
      setCurrentCategory(category);
    } else {
      setCurrentCategory({
        name: '',
        slug: '',
        description: '',
        image: '/assets/logo.svg'
      });
    }
    setCategoryModalOpen(true);
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCategory) return;
    setLoading(true);

    try {
      const isEdit = !!currentCategory.id;
      const url = '/api/admin/categories';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentCategory)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Operation failed.');

      // Refresh list
      const fetchRes = await fetch('/api/admin/categories');
      const fetchData = await fetchRes.json();
      if (fetchData.success) {
        setCategoryList(fetchData.categories);
      }

      setCategoryModalOpen(false);
      setCurrentCategory(null);
      showNotification(`Category ${isEdit ? 'updated' : 'created'} successfully!`, 'success');
    } catch (err: any) {
      showNotification(err.message || 'Operation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? Warning: Products inside this category will be affected.')) return;
    try {
      const res = await fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete category.');

      setCategoryList(prev => prev.filter(c => c.id !== id));
      showNotification('Category deleted successfully.', 'success');
    } catch (err: any) {
      showNotification(err.message || 'Failed to delete category', 'error');
    }
  };

  // --- Orders status update ---
  const handleOrderStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');

      setOrderList(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      showNotification('Order status updated.', 'success');
    } catch (err: any) {
      showNotification(err.message || 'Failed to update order status', 'error');
    }
  };

  // --- Custom Orders status update ---
  const handleCustomStatusChange = async (reqId: string, newStatus: string) => {
    try {
      const res = await fetch('/api/admin/custom-orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: reqId, status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');

      setCustomList(prev => prev.map(c => c.id === reqId ? { ...c, status: newStatus } : c));
      showNotification('Custom inquiry status updated.', 'success');
    } catch (err: any) {
      showNotification(err.message || 'Failed to update status', 'error');
    }
  };

  // --- Messages mark read ---
  const handleMessageMarkRead = async (msgId: string) => {
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: msgId, isRead: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to mark message.');

      setMessageList(prev => prev.map(m => m.id === msgId ? { ...m, isRead: true } : m));
      showNotification('Message marked as read.', 'success');
    } catch (err: any) {
      showNotification(err.message || 'Failed to update message', 'error');
    }
  };

  // --- Settings save ---
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const rateInCents = Math.round(parseFloat(shippingRate || '0') * 100);
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: [
            { key: 'whatsapp_number', value: whatsappNumber },
            { key: 'shipping_flat_rate', value: rateInCents.toString() }
          ]
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings.');

      setSettingList(data.settings);
      showNotification('Settings updated successfully.', 'success');
    } catch (err: any) {
      showNotification(err.message || 'Failed to save settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  const formatDate = (date: any) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 items-start">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-brand-card border border-brand-beige/25 p-5 rounded-3xl space-y-6 shrink-0 shadow-sm">
        <div className="flex items-center gap-2 pb-4 border-b border-brand-beige/35 text-brand-text">
          <ShieldAlert className="h-5 w-5 text-brand-brown" />
          <h2 className="font-serif text-lg font-semibold">Admin Panel</h2>
        </div>

        <nav className="flex flex-col space-y-1.5 font-sans">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-left transition-all duration-300 ${
              activeTab === 'overview'
                ? 'bg-brand-brown text-white shadow-sm'
                : 'text-brand-text/75 hover:bg-brand-bg/50 hover:text-brand-brown'
            }`}
          >
            <Activity className="h-4.5 w-4.5" />
            Overview
          </button>
          
          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-left transition-all duration-300 ${
              activeTab === 'products'
                ? 'bg-brand-brown text-white shadow-sm'
                : 'text-brand-text/75 hover:bg-brand-bg/50 hover:text-brand-brown'
            }`}
          >
            <Package className="h-4.5 w-4.5" />
            Products
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-left transition-all duration-300 ${
              activeTab === 'categories'
                ? 'bg-brand-brown text-white shadow-sm'
                : 'text-brand-text/75 hover:bg-brand-bg/50 hover:text-brand-brown'
            }`}
          >
            <Layers className="h-4.5 w-4.5" />
            Categories
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-left transition-all duration-300 ${
              activeTab === 'orders'
                ? 'bg-brand-brown text-white shadow-sm'
                : 'text-brand-text/75 hover:bg-brand-bg/50 hover:text-brand-brown'
            }`}
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            Orders ({orderList.filter(o => o.status === 'PENDING').length})
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-left transition-all duration-300 ${
              activeTab === 'custom'
                ? 'bg-brand-brown text-white shadow-sm'
                : 'text-brand-text/75 hover:bg-brand-bg/50 hover:text-brand-brown'
            }`}
          >
            <Gift className="h-4.5 w-4.5" />
            Custom Orders
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-left transition-all duration-300 ${
              activeTab === 'messages'
                ? 'bg-brand-brown text-white shadow-sm'
                : 'text-brand-text/75 hover:bg-brand-bg/50 hover:text-brand-brown'
            }`}
          >
            <MessageSquare className="h-4.5 w-4.5" />
            Messages ({messageList.filter(m => !m.isRead).length})
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-left transition-all duration-300 ${
              activeTab === 'settings'
                ? 'bg-brand-brown text-white shadow-sm'
                : 'text-brand-text/75 hover:bg-brand-bg/50 hover:text-brand-brown'
            }`}
          >
            <Settings className="h-4.5 w-4.5" />
            Settings
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-left transition-all duration-300 ${
              activeTab === 'logs'
                ? 'bg-brand-brown text-white shadow-sm'
                : 'text-brand-text/75 hover:bg-brand-bg/50 hover:text-brand-brown'
            }`}
          >
            <Activity className="h-4.5 w-4.5" />
            Audit Logs
          </button>
        </nav>
      </aside>

      {/* Main Panel Content Area */}
      <section className="flex-1 w-full space-y-6">
        {/* Success/Error Notifications */}
        {successMsg && (
          <div className="bg-brand-sage/10 border border-brand-sage/20 text-[#3b664d] px-5 py-3.5 rounded-2xl text-xs font-sans font-semibold animate-slide-in">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="bg-brand-rose/5 border border-brand-rose/30 text-brand-rose px-5 py-3.5 rounded-2xl text-xs font-sans font-semibold animate-shake">
            {errorMsg}
          </div>
        )}

        {/* --- 1. OVERVIEW TAB --- */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-brand-card p-6 rounded-3xl border border-brand-beige/25 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#f0ebd8] text-brand-brown flex items-center justify-center shrink-0">
                  <DollarSign className="h-6 w-6 stroke-[1.8]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold font-sans text-brand-text/45 uppercase tracking-wider block">Total Sales</span>
                  <span className="text-xl font-bold font-sans text-brand-text block mt-0.5">{formatPrice(stats.totalSales)}</span>
                </div>
              </div>

              <div className="bg-brand-card p-6 rounded-3xl border border-brand-beige/25 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                  <Clock className="h-6 w-6 stroke-[1.8]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold font-sans text-brand-text/45 uppercase tracking-wider block">Pending Orders</span>
                  <span className="text-xl font-bold font-sans text-brand-text block mt-0.5">{stats.pendingOrders} orders</span>
                </div>
              </div>

              <div className="bg-brand-card p-6 rounded-3xl border border-brand-beige/25 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#eef6f1] text-[#3b664d] flex items-center justify-center shrink-0">
                  <CheckCircle className="h-6 w-6 stroke-[1.8]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold font-sans text-brand-text/45 uppercase tracking-wider block">Completed Orders</span>
                  <span className="text-xl font-bold font-sans text-brand-text block mt-0.5">{stats.completedOrders} orders</span>
                </div>
              </div>

              <div className="bg-brand-card p-6 rounded-3xl border border-brand-beige/25 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-bg text-brand-text/80 flex items-center justify-center shrink-0">
                  <Package className="h-6 w-6 stroke-[1.8]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold font-sans text-brand-text/45 uppercase tracking-wider block">Active Products</span>
                  <span className="text-xl font-bold font-sans text-brand-text block mt-0.5">{stats.totalProducts} pieces</span>
                </div>
              </div>

              <div className="bg-brand-card p-6 rounded-3xl border border-brand-beige/25 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-rose/10 text-brand-rose flex items-center justify-center shrink-0">
                  <Gift className="h-6 w-6 stroke-[1.8]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold font-sans text-brand-text/45 uppercase tracking-wider block">Custom Inquiries</span>
                  <span className="text-xl font-bold font-sans text-brand-text block mt-0.5">{stats.customRequests} requests</span>
                </div>
              </div>
            </div>

            {/* Recent Orders List */}
            <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 shadow-sm space-y-4">
              <h3 className="font-serif text-lg font-semibold text-brand-text">Recent Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead>
                    <tr className="border-b border-brand-beige/35 text-brand-text/50 uppercase tracking-wider font-bold">
                      <th className="pb-3 pr-4">Order Code</th>
                      <th className="pb-3 pr-4">Customer</th>
                      <th className="pb-3 pr-4">Date</th>
                      <th className="pb-3 pr-4">Total</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-beige/20 text-brand-text/85">
                    {orderList.slice(0, 5).map(o => (
                      <tr key={o.id} className="hover:bg-brand-bg/20">
                        <td className="py-3.5 pr-4 font-bold text-brand-brown">{o.orderNumber}</td>
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold">{o.fullName}</p>
                          <span className="text-[10px] text-brand-text/50">{o.email}</span>
                        </td>
                        <td className="py-3.5 pr-4">{formatDate(o.createdAt)}</td>
                        <td className="py-3.5 pr-4 font-semibold">{formatPrice(o.total)}</td>
                        <td className="py-3.5">
                          <span className="inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide border bg-brand-bg text-brand-text/70 border-brand-beige/30">
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* --- 2. PRODUCTS TAB --- */}
        {activeTab === 'products' && (
          <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="font-serif text-xl font-semibold text-brand-text">Manage Products</h3>
              <button
                onClick={() => handleOpenProductModal()}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-brand-brown px-4 py-2.5 text-xs font-bold font-sans tracking-wide text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-sm cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Product
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="border-b border-brand-beige/35 text-brand-text/50 uppercase tracking-wider font-bold">
                    <th className="pb-3 pr-4">Image</th>
                    <th className="pb-3 pr-4">Name</th>
                    <th className="pb-3 pr-4">Category</th>
                    <th className="pb-3 pr-4">Price</th>
                    <th className="pb-3 pr-4">Stock</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-beige/20 text-brand-text/85">
                  {productList.map(p => (
                    <tr key={p.id} className="hover:bg-brand-bg/20">
                      <td className="py-3.5 pr-4 shrink-0">
                        <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-brand-beige/25 bg-brand-bg">
                          <Image src={p.mainImage} alt={p.name} fill className="object-cover" />
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-brand-text">
                        <p className="font-serif text-sm">{p.name}</p>
                        <span className="text-[10px] text-brand-text/50">{p.slug}</span>
                      </td>
                      <td className="py-3.5 pr-4 text-brand-text/75">{p.category?.name || 'Unassigned'}</td>
                      <td className="py-3.5 pr-4">
                        {p.discountPrice ? (
                          <div className="flex flex-col">
                            <span className="font-bold">{formatPrice(p.discountPrice)}</span>
                            <span className="text-[10px] text-brand-text/40 line-through">{formatPrice(p.price)}</span>
                          </div>
                        ) : (
                          <span className="font-bold">{formatPrice(p.price)}</span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold ${
                          p.stockStatus === 'IN_STOCK' ? 'bg-[#eef6f1] text-[#3b664d]' : 'bg-brand-rose/10 text-brand-rose'
                        }`}>
                          {p.stockStatus === 'IN_STOCK' ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className={`w-2 h-2 rounded-full inline-block ${p.isActive ? 'bg-brand-sage' : 'bg-brand-rose'}`} />
                        <span className="ml-1.5">{p.isActive ? 'Active' : 'Hidden'}</span>
                      </td>
                      <td className="py-3.5 text-right space-x-2 shrink-0">
                        <button
                          onClick={() => handleOpenProductModal(p)}
                          className="p-1.5 rounded-lg border border-brand-beige/50 text-brand-brown hover:bg-brand-brown hover:text-white transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5 stroke-[1.8]" />
                        </button>
                        <button
                          onClick={() => handleProductDelete(p.id)}
                          className="p-1.5 rounded-lg border border-brand-rose/30 text-brand-rose hover:bg-brand-rose hover:text-white transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.8]" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- 3. CATEGORIES TAB --- */}
        {activeTab === 'categories' && (
          <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="font-serif text-xl font-semibold text-brand-text">Manage Categories</h3>
              <button
                onClick={() => handleOpenCategoryModal()}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-brand-brown px-4 py-2.5 text-xs font-bold font-sans tracking-wide text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-sm cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Category
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="border-b border-brand-beige/35 text-brand-text/50 uppercase tracking-wider font-bold">
                    <th className="pb-3 pr-4">Image</th>
                    <th className="pb-3 pr-4">Name</th>
                    <th className="pb-3 pr-4">Slug</th>
                    <th className="pb-3 pr-4">Description</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-beige/20 text-brand-text/85">
                  {categoryList.map(c => (
                    <tr key={c.id} className="hover:bg-brand-bg/20">
                      <td className="py-3.5 pr-4 shrink-0">
                        <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-brand-beige/25 bg-brand-bg">
                          <Image src={c.image || '/assets/logo.svg'} alt={c.name} fill className="object-cover p-1.5" />
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-brand-text font-serif text-sm">{c.name}</td>
                      <td className="py-3.5 pr-4 text-brand-brown font-semibold">{c.slug}</td>
                      <td className="py-3.5 pr-4 text-brand-text/70 line-clamp-2 max-w-xs">{c.description || '-'}</td>
                      <td className="py-3.5 pr-4">
                        <span className={`w-2 h-2 rounded-full inline-block ${c.isActive ? 'bg-brand-sage' : 'bg-brand-rose'}`} />
                        <span className="ml-1.5">{c.isActive ? 'Active' : 'Hidden'}</span>
                      </td>
                      <td className="py-3.5 text-right space-x-2 shrink-0">
                        <button
                          onClick={() => handleOpenCategoryModal(c)}
                          className="p-1.5 rounded-lg border border-brand-beige/50 text-brand-brown hover:bg-brand-brown hover:text-white transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5 stroke-[1.8]" />
                        </button>
                        <button
                          onClick={() => handleCategoryDelete(c.id)}
                          className="p-1.5 rounded-lg border border-brand-rose/30 text-brand-rose hover:bg-brand-rose hover:text-white transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.8]" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- 4. ORDERS TAB --- */}
        {activeTab === 'orders' && (
          <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 shadow-sm space-y-6">
            <h3 className="font-serif text-xl font-semibold text-brand-text">Manage Customer Orders</h3>

            <div className="space-y-6">
              {orderList.map(o => (
                <div key={o.id} className="border border-brand-beige/35 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-beige/20 pb-3">
                    <div>
                      <span className="text-sm font-bold font-sans text-brand-brown tracking-wider">{o.orderNumber}</span>
                      <p className="text-[10px] text-brand-text/50 font-sans mt-0.5">Placed on {formatDate(o.createdAt)}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Status Dropdown */}
                      <select
                        value={o.status}
                        onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                        className="bg-brand-bg border border-brand-beige/45 px-3 py-1.5 rounded-xl text-xs font-semibold font-sans text-brand-text focus:outline-none"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                      
                      <span className="text-base font-bold font-sans text-brand-text">{formatPrice(o.total)}</span>
                    </div>
                  </div>

                  {/* Customer details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans text-brand-text/80">
                    <div>
                      <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider">Customer Details</span>
                      <p className="font-semibold mt-0.5">{o.fullName}</p>
                      <p className="text-brand-text/60 mt-0.5">{o.email} | {o.phone}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider">Shipping Address</span>
                      <p className="mt-0.5">{o.addressLine1}</p>
                      <p className="text-brand-text/65 mt-0.5">{o.city}, {o.state} {o.postalCode}</p>
                    </div>
                  </div>

                  {/* Items mini list */}
                  <div className="space-y-1.5 border-t border-brand-beige/15 pt-3">
                    <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider block">Ordered Items</span>
                    {o.items.map(item => (
                      <div key={item.id} className="flex justify-between items-center text-xs font-sans text-brand-text/80">
                        <span>{item.name} <span className="text-brand-text/50">({item.color} / {item.size})</span> &times; {item.quantity}</span>
                        <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- 5. CUSTOM ORDERS TAB --- */}
        {activeTab === 'custom' && (
          <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 shadow-sm space-y-6">
            <h3 className="font-serif text-xl font-semibold text-brand-text">Custom Crochet Inquiries</h3>

            <div className="space-y-6">
              {customList.map(c => (
                <div key={c.id} className="border border-brand-beige/35 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-beige/20 pb-3">
                    <div>
                      <h4 className="text-base font-serif font-semibold text-brand-text">{c.productType}</h4>
                      <p className="text-[10px] text-brand-text/50 font-sans mt-0.5">Submitted on {formatDate(c.createdAt)}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Status Dropdown */}
                      <select
                        value={c.status}
                        onChange={(e) => handleCustomStatusChange(c.id, e.target.value)}
                        className="bg-brand-bg border border-brand-beige/45 px-3 py-1.5 rounded-xl text-xs font-semibold font-sans text-brand-text focus:outline-none"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="UNDER_REVIEW">UNDER REVIEW</option>
                        <option value="ACCEPTED">ACCEPTED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </div>
                  </div>

                  {/* Customer details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans text-brand-text/80">
                    <div>
                      <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider">Client Contact</span>
                      <p className="font-semibold mt-0.5">{c.fullName}</p>
                      <p className="text-brand-text/60 mt-0.5">{c.email} | {c.phone}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider">Delivery Specifications</span>
                      <p className="mt-0.5">Location: <span className="font-semibold text-brand-text">{c.deliveryLocation}</span></p>
                      <p className="text-brand-text/65 mt-0.5">Required Date: <span className="font-semibold text-brand-brown">{formatDate(c.requiredDate)}</span></p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-4 text-xs font-sans text-brand-text/80 border-t border-brand-beige/15 pt-3">
                    <div>
                      <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider block">Budget Range</span>
                      <span className="font-semibold text-brand-text">{c.budgetRange}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider block">Colors / Sizes</span>
                      <span>Color: {c.preferredColor} | Size: {c.size}</span>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="bg-brand-bg/40 p-4 rounded-xl border border-brand-beige/15 text-xs font-sans text-brand-text/75 leading-relaxed">
                    <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider block mb-1">Client Design Message</span>
                    {c.message}
                  </div>

                  {/* Reference Image */}
                  {c.referenceImageUrl && (
                    <div className="flex items-center gap-2 pt-2 text-xs font-sans text-brand-text/70 border-t border-brand-beige/15">
                      <CheckCircle className="h-4.5 w-4.5 text-brand-sage" />
                      <span>Attachment uploaded:</span>
                      <a
                        href={c.referenceImageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-brand-brown hover:underline flex items-center gap-1"
                      >
                        Open reference file
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- 6. MESSAGES TAB --- */}
        {activeTab === 'messages' && (
          <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 shadow-sm space-y-6">
            <h3 className="font-serif text-xl font-semibold text-brand-text">Contact Messages</h3>

            <div className="space-y-4">
              {messageList.map(m => (
                <div key={m.id} className={`border border-brand-beige/35 rounded-2xl p-5 space-y-3.5 transition-colors ${
                  !m.isRead ? 'bg-brand-brown/5 border-brand-brown/20' : 'bg-transparent'
                }`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <h4 className="font-serif text-base font-semibold text-brand-text">{m.subject}</h4>
                      <p className="text-[10px] font-sans text-brand-text/50">
                        From <span className="font-bold text-brand-text">{m.name}</span> ({m.email}) on {formatDate(m.createdAt)}
                      </p>
                    </div>

                    {!m.isRead && (
                      <button
                        onClick={() => handleMessageMarkRead(m.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-brand-sage/10 text-brand-sage border border-brand-sage/20 px-3 py-1 text-[10px] font-bold font-sans uppercase hover:bg-brand-sage hover:text-white transition-all duration-300"
                      >
                        <Check className="h-3 w-3" />
                        Mark Read
                      </button>
                    )}
                  </div>

                  <p className="text-xs font-sans text-brand-text/80 leading-relaxed bg-brand-bg/30 p-3 rounded-xl">
                    {m.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- 7. SETTINGS TAB --- */}
        {activeTab === 'settings' && (
          <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="font-serif text-xl font-semibold text-brand-text pb-2 border-b border-brand-beige/35">Boutique Configuration Settings</h3>

            <form onSubmit={handleSettingsSubmit} className="space-y-6 max-w-md">
              <div className="space-y-2.5">
                <label htmlFor="whatsapp" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                  Studio WhatsApp Contact Number
                </label>
                <input
                  type="text"
                  id="whatsapp"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="e.g. +1234567890"
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                />
                <span className="text-[9px] font-sans text-brand-text/50 block">Requires full country code without space or symbols (e.g. +14155552671).</span>
              </div>

              <div className="space-y-2.5">
                <label htmlFor="shipping" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                  Flat Rate Shipping Fee ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  id="shipping"
                  required
                  value={shippingRate}
                  onChange={(e) => setShippingRate(e.target.value)}
                  placeholder="e.g. 5.00"
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-2xl bg-brand-brown hover:bg-brand-brown-dark text-white px-6 py-3 text-xs font-bold font-sans tracking-wide uppercase transition-all duration-300 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* --- 8. AUDIT LOGS TAB --- */}
        {activeTab === 'logs' && (
          <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 shadow-sm space-y-6">
            <h3 className="font-serif text-xl font-semibold text-brand-text">Admin Audit Trails</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="border-b border-brand-beige/35 text-brand-text/50 uppercase tracking-wider font-bold">
                    <th className="pb-3 pr-4">Timestamp</th>
                    <th className="pb-3 pr-4">Performed By</th>
                    <th className="pb-3 pr-4">Action</th>
                    <th className="pb-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-beige/20 text-brand-text/80">
                  {logList.map(l => (
                    <tr key={l.id} className="hover:bg-brand-bg/20">
                      <td className="py-3 pr-4 font-mono text-[10px] text-brand-text/60 shrink-0">{formatDate(l.createdAt)}</td>
                      <td className="py-3 pr-4">
                        {l.user ? (
                          <div className="flex flex-col">
                            <span className="font-semibold text-brand-text">{l.user.name}</span>
                            <span className="text-[10px] text-brand-text/50">{l.user.email}</span>
                          </div>
                        ) : (
                          <span className="text-brand-text/50 italic">Guest Client</span>
                        )}
                      </td>
                      <td className="py-3 pr-4 font-bold text-brand-brown shrink-0">{l.action}</td>
                      <td className="py-3 text-brand-text/75 leading-relaxed max-w-sm">{l.details || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* --- MODAL DIALOGS --- */}

      {/* Product Add/Edit Modal */}
      {productModalOpen && currentProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-text/40 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-brand-card rounded-3xl border border-brand-beige/30 p-6 sm:p-8 w-full max-w-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif text-2xl font-light text-brand-text pb-4 border-b border-brand-beige/35 mb-6">
              {currentProduct.id ? 'Edit Crochet Product' : 'Add New Crochet Product'}
            </h3>

            <form onSubmit={handleProductSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Product Name</label>
                  <input
                    type="text"
                    required
                    value={currentProduct.name}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none focus:border-brand-brown"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Product Slug</label>
                  <input
                    type="text"
                    required
                    value={currentProduct.slug}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, slug: e.target.value.toLowerCase().replace(/ /g, '-') })}
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none focus:border-brand-brown"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Category</label>
                  <select
                    value={currentProduct.categoryId}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, categoryId: e.target.value })}
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none h-[34px]"
                  >
                    {categoryList.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={currentProduct.price}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, price: parseFloat(e.target.value) })}
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none h-[34px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Discount Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={currentProduct.discountPrice || ''}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, discountPrice: e.target.value ? parseFloat(e.target.value) : null })}
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none h-[34px]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Description</label>
                <textarea
                  required
                  rows={3}
                  value={currentProduct.description}
                  onChange={(e) => setCurrentProduct({ ...currentProduct, description: e.target.value })}
                  className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none focus:border-brand-brown"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Image Asset Path</label>
                  <input
                    type="text"
                    required
                    value={currentProduct.mainImage}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, mainImage: e.target.value })}
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Yarn Material</label>
                  <input
                    type="text"
                    required
                    value={currentProduct.material}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, material: e.target.value })}
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Color Options (Comma-separated)</label>
                  <input
                    type="text"
                    value={currentProduct.colors}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, colors: e.target.value })}
                    placeholder="e.g. Cream, Oatmeal, Sage Green"
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Sizes (Comma-separated)</label>
                  <input
                    type="text"
                    value={currentProduct.sizes}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, sizes: e.target.value })}
                    placeholder="e.g. One Size, Small, Medium"
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Estimated Craft Time</label>
                  <input
                    type="text"
                    required
                    value={currentProduct.makingTime}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, makingTime: e.target.value })}
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Delivery time</label>
                  <input
                    type="text"
                    required
                    value={currentProduct.deliveryTime}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, deliveryTime: e.target.value })}
                    className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Care Instructions</label>
                <input
                  type="text"
                  required
                  value={currentProduct.careInstructions}
                  onChange={(e) => setCurrentProduct({ ...currentProduct, careInstructions: e.target.value })}
                  className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75 block">Stock Status</label>
                  <select
                    value={currentProduct.stockStatus}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, stockStatus: e.target.value })}
                    className="bg-white border border-brand-beige/45 px-2 py-1.5 rounded-xl text-xs font-sans focus:outline-none"
                  >
                    <option value="IN_STOCK">In Stock</option>
                    <option value="OUT_OF_STOCK">Out of Stock</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75 block">Craft Status</label>
                  <select
                    value={currentProduct.makingStatus}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, makingStatus: e.target.value })}
                    className="bg-white border border-brand-beige/45 px-2 py-1.5 rounded-xl text-xs font-sans focus:outline-none"
                  >
                    <option value="READY_STOCK">Ready Stock</option>
                    <option value="MADE_TO_ORDER">Made to Order</option>
                  </select>
                </div>

                <label className="flex items-center gap-2.5 pt-6 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentProduct.isFeatured}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, isFeatured: e.target.checked })}
                    className="h-4 w-4 accent-brand-brown"
                  />
                  <span className="text-xs font-sans font-semibold text-brand-text">Featured</span>
                </label>

                <label className="flex items-center gap-2.5 pt-6 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentProduct.isActive}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, isActive: e.target.checked })}
                    className="h-4 w-4 accent-brand-brown"
                  />
                  <span className="text-xs font-sans font-semibold text-brand-text">Active Listing</span>
                </label>
              </div>

              <div className="border-t border-brand-beige/35 pt-5 flex items-center justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-2xl border border-brand-beige/40 px-5 py-2.5 text-xs font-bold font-sans tracking-wide uppercase transition-colors hover:bg-brand-bg/50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-2xl bg-brand-brown text-white px-5 py-2.5 text-xs font-bold font-sans tracking-wide uppercase transition-colors hover:bg-brand-brown-dark cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Add/Edit Modal */}
      {categoryModalOpen && currentCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-text/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-brand-card rounded-3xl border border-brand-beige/30 p-6 sm:p-8 w-full max-w-md shadow-2xl relative">
            <h3 className="font-serif text-2xl font-light text-brand-text pb-4 border-b border-brand-beige/35 mb-6">
              {currentCategory.id ? 'Edit Category' : 'Add New Category'}
            </h3>

            <form onSubmit={handleCategorySubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Category Name</label>
                <input
                  type="text"
                  required
                  value={currentCategory.name}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, name: e.target.value })}
                  className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Category Slug</label>
                <input
                  type="text"
                  required
                  value={currentCategory.slug}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, slug: e.target.value.toLowerCase().replace(/ /g, '-') })}
                  className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Description</label>
                <textarea
                  rows={3}
                  value={currentCategory.description || ''}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, description: e.target.value })}
                  className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-brand-text/75">Illustration Vector Path</label>
                <input
                  type="text"
                  value={currentCategory.image || ''}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, image: e.target.value })}
                  className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-xl focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentCategory.isActive !== undefined ? currentCategory.isActive : true}
                  onChange={(e) => setCurrentCategory({ ...currentCategory, isActive: e.target.checked })}
                  className="h-4 w-4 accent-brand-brown"
                />
                <span className="text-xs font-sans font-semibold text-brand-text">Active collection</span>
              </label>

              <div className="border-t border-brand-beige/35 pt-5 flex items-center justify-end gap-3.5 mt-6">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="rounded-2xl border border-brand-beige/40 px-5 py-2.5 text-xs font-bold font-sans tracking-wide uppercase transition-colors hover:bg-brand-bg/50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-2xl bg-brand-brown text-white px-5 py-2.5 text-xs font-bold font-sans tracking-wide uppercase transition-colors hover:bg-brand-brown-dark cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

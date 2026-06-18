import React from 'react';
import { redirect } from 'next/navigation';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AdminDashboard from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic'; // Do not cache admin page

export default async function AdminPage() {
  // 1. Enforce strict server-side admin authentication guard
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    redirect('/login');
  }

  // 2. Calculate Dashboard Statistics
  // Calculate start of current month for monthly revenue
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [
    totalSalesAggregation,
    monthlySalesAggregation,
    pendingOrdersCount,
    completedOrdersCount,
    totalProductsCount,
    customRequestsCount,
  ] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: {
        createdAt: { gte: startOfMonth },
      },
    }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ where: { status: 'COMPLETED' } }),
    prisma.product.count(),
    prisma.customOrderRequest.count(),
  ]);

  const stats = {
    totalSales: totalSalesAggregation._sum.total || 0,
    monthlyRevenue: monthlySalesAggregation._sum.total || 0,
    pendingOrders: pendingOrdersCount,
    completedOrders: completedOrdersCount,
    totalProducts: totalProductsCount,
    customRequests: customRequestsCount,
  };

  // 3. Fetch CRUD datasets in parallel from SQLite
  const [
    productsRaw,
    categoriesRaw,
    ordersRaw,
    customRequestsRaw,
    messagesRaw,
    settingsRaw,
    logsRaw,
  ] = await Promise.all([
    // Products
    prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    }),
    // Categories
    prisma.category.findMany({
      orderBy: { name: 'asc' },
    }),
    // Orders
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    }),
    // Custom order requests
    prisma.customOrderRequest.findMany({
      orderBy: { createdAt: 'desc' },
    }),
    // Contact messages
    prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    }),
    // Site settings
    prisma.setting.findMany(),
    // Audit activity logs
    prisma.activityLog.findMany({
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
  ]);

  // Cast retrieved models safely
  const products = productsRaw as any[];
  const categories = categoriesRaw as any[];
  const orders = ordersRaw as any[];
  const customRequests = customRequestsRaw as any[];
  const messages = messagesRaw as any[];
  const settings = settingsRaw as any[];
  const logs = logsRaw as any[];

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex-1 w-full">
        {/* Dashboard Title Header */}
        <div className="pb-6 border-b border-brand-beige/35 mb-10 space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-brand-text">
            Boutique Administrative <span className="font-medium italic text-brand-brown">Dashboard</span>
          </h1>
          <p className="text-xs font-sans text-brand-text/50">
            Secure admin workspace. Manage store inventory, orders, settings, and review client custom craft inquiries.
          </p>
        </div>

        {/* Dashboard Container Wrapper */}
        <AdminDashboard
          stats={stats}
          products={products}
          categories={categories}
          orders={orders}
          customRequests={customRequests}
          messages={messages}
          settings={settings}
          logs={logs}
        />
      </main>

      <Footer />
    </>
  );
}

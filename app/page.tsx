"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  IndianRupee,
  AlertTriangle,
  Receipt,
  ArrowRight,
  TrendingUp,
  Sparkles,
} from "lucide-react";

export default function HomeDashboard() {
  const [products, setProducts] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [prodRes, salesRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/sales"),
        ]);
        const prodData = await prodRes.json();
        const salesData = await salesRes.json();

        if (prodData.success) setProducts(prodData.products);
        if (salesData.success) setSales(salesData.sales);
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalRevenue = sales.reduce((sum, sale) => sum + (sale.grandTotal || sale.totalAmount || 0), 0);
  const totalOrders = sales.length;
  const totalProducts = products.length;
  const lowStockItems = products.filter(
    (item) => item.stockQuantity <= (item.lowStockThreshold ?? 5)
  );

  // SmartBiz AI Automated Insights Engine
  const generateAIInsights = () => {
    const insights: string[] = [];
    if (lowStockItems.length > 0) {
      insights.push(
        `Restock Priority: "${lowStockItems[0].name}" ka stock sirf ${lowStockItems[0].stockQuantity} bacha hai—turant order place karein taaki sales na ruke.`
      );
    }
    if (sales.length > 0) {
      const avgOrder = Math.round(totalRevenue / sales.length);
      insights.push(
        `Average Order Value ₹${avgOrder} hai. Combo offers ya bundle deals lagakar per-bill value 15-20% tak badhayi ja sakti hai.`
      );
    } else {
      insights.push("Abhi tak koi sale record nahi hui hai. POS Billing se pehla invoice generate karke live analytics shuru karein.");
    }
    if (products.length > 0 && lowStockItems.length === 0) {
      insights.push("Inventory Health Excellent: Sabhi items ka stock safe level par hai.");
    }
    return insights;
  };

  const aiInsights = generateAIInsights();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Top Navbar / Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-900">
              <LayoutDashboard className="text-blue-600 w-7 h-7" /> SmartBiz AI Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Inventory Management, POS Billing & Real-Time Sales Analytics
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/inventory"
              className="px-4 py-2.5 rounded-xl border font-medium hover:bg-slate-100 inline-flex items-center gap-2"
            >
              <Package className="w-4 h-4 text-blue-600" /> Manage Inventory
            </Link>
            <Link
              href="/billing"
              className="bg-blue-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-blue-700 inline-flex items-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" /> New POS Bill
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          <div className="bg-white p-5 rounded-2xl shadow-sm border">
            <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
              <span>Total Revenue</span>
              <IndianRupee className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {loading ? "..." : `₹${totalRevenue.toLocaleString("en-IN")}`}
            </p>
            <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Live sales synced
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border">
            <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
              <span>Total Invoices</span>
              <Receipt className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{loading ? "..." : totalOrders}</p>
            <p className="text-xs text-slate-500 mt-1">Completed POS bills</p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border">
            <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
              <span>Total Products</span>
              <Package className="w-5 h-5 text-indigo-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{loading ? "..." : totalProducts}</p>
            <p className="text-xs text-slate-500 mt-1">Active items in catalog</p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border">
            <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
              <span>Low Stock Alerts</span>
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <p className="text-2xl font-bold text-red-600">{loading ? "..." : lowStockItems.length}</p>
            <p className="text-xs text-slate-500 mt-1">Items needing restock</p>
          </div>
        </div>

        {/* AI Smart Insights Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white p-6 rounded-2xl shadow-sm mb-8">
          <h2 className="font-bold text-lg flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-amber-300" /> SmartBiz AI Advisor & Insights
          </h2>
          <ul className="space-y-2 text-sm text-blue-50">
            {loading ? (
              <li>Analyzing your business data...</li>
            ) : (
              aiInsights.map((tip, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="font-bold text-amber-300">•</span>
                  <span>{tip}</span>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Bottom Two Columns: Low Stock Alerts & Recent Sales */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Low Stock Section */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" /> Low Stock Alerts
              </h2>
              <Link href="/inventory" className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1">
                Restock <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Checking stock levels...</p>
            ) : lowStockItems.length === 0 ? (
              <div className="p-6 text-center bg-emerald-50/70 rounded-xl border border-emerald-100 text-emerald-700 text-sm">
                Sabhi products ka stock paryapt hai! Koi low-stock alert nahi hai.
              </div>
            ) : (
              <div className="divide-y">
                {lowStockItems.map((item) => (
                  <div key={item._id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-slate-500">SKU: {item.sku} • Price: ₹{item.price}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                      Only {item.stockQuantity} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Sales Section */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Receipt className="w-5 h-5 text-blue-600" /> Recent Invoices
              </h2>
              <Link href="/billing" className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1">
                Create Bill <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Loading sales...</p>
            ) : sales.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">Abhi tak koi invoice generate nahi hua hai.</p>
            ) : (
              <div className="divide-y">
                {sales.slice(0, 6).map((sale) => (
                  <div key={sale._id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-mono font-semibold text-sm text-blue-600">{sale.invoiceNumber}</p>
                      <p className="text-xs text-slate-500">
                        {sale.customerName} • {sale.paymentMethod} • {new Date(sale.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="font-bold text-emerald-600">
                      ₹{sale.grandTotal || sale.totalAmount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Trash2, AlertTriangle, Package, ArrowLeft } from "lucide-react";

export default function InventoryPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    category: "General",
    sku: "",
    price: "",
    stockQuantity: "",
    lowStockThreshold: "5",
  });

  const fetchProducts = async () => {
    const res = await fetch("/api/products");
    const data = await res.json();
    if (data.success) setProducts(data.products);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity),
        lowStockThreshold: Number(form.lowStockThreshold),
      }),
    });
    const data = await res.json();
    if (data.success) {
      setForm({ name: "", category: "General", sku: "", price: "", stockQuantity: "", lowStockThreshold: "5" });
      fetchProducts();
    } else {
      alert("Error: " + data.error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Kya aap is product ko delete karna chahte hain?")) return;
    await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    fetchProducts();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 text-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 bg-white rounded-lg border hover:bg-slate-100">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Package className="text-blue-600" /> SmartBiz Inventory Management
            </h1>
          </div>
          <Link href="/billing" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700">
            Go to POS Billing →
          </Link>
        </div>

        {/* Add Product Form */}
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border mb-8 grid grid-cols-1 md:grid-cols-6 gap-4">
          <input
            type="text"
            placeholder="Product Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border p-2.5 rounded-lg md:col-span-2"
          />
          <input
            type="text"
            placeholder="SKU / Code (e.g. SKU01)"
            required
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
            className="border p-2.5 rounded-lg"
          />
          <input
            type="number"
            placeholder="Price (₹)"
            required
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="border p-2.5 rounded-lg"
          />
          <input
            type="number"
            placeholder="Stock Qty"
            required
            value={form.stockQuantity}
            onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
            className="border p-2.5 rounded-lg"
          />
          <button type="submit" className="bg-emerald-600 text-white font-semibold rounded-lg flex items-center justify-center gap-1 hover:bg-emerald-700 p-2.5">
            <Plus className="w-5 h-5" /> Add Item
          </button>
        </form>

        {/* Product Table */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-100 text-slate-600 text-sm uppercase">
              <tr>
                <th className="p-4">SKU</th>
                <th className="p-4">Product Name</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan={6} className="p-6 text-center">Loading inventory...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">Koi product nahi hai. Upar se naya samaan add karein!</td></tr>
              ) : (
                products.map((item) => {
                  const isLow = item.stockQuantity <= item.lowStockThreshold;
                  return (
                    <tr key={item._id} className="hover:bg-slate-50">
                      <td className="p-4 font-mono text-sm">{item.sku}</td>
                      <td className="p-4 font-medium">{item.name}</td>
                      <td className="p-4">₹{item.price}</td>
                      <td className="p-4 font-bold">{item.stockQuantity}</td>
                      <td className="p-4">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                            <AlertTriangle className="w-3.5 h-3.5" /> Low Stock
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDelete(item._id)} className="text-red-500 hover:text-red-700 p-1">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
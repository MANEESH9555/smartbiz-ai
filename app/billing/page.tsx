"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { QRCodeCanvas } from "qrcode.react";
import jsPDF from "jspdf";
import { ShoppingCart, Plus, Minus, Trash2, FileDown, ArrowLeft, CheckCircle } from "lucide-react";

export default function BillingPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [gstPercent, setGstPercent] = useState(18);
  const [generatedInvoice, setGeneratedInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    const res = await fetch("/api/products");
    const data = await res.json();
    if (data.success) setProducts(data.products);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const addToCart = (product: any) => {
    if (product.stockQuantity <= 0) {
      alert("Ye item Out of Stock hai!");
      return;
    }
    const existing = cart.find((item) => item.productId === product._id);
    if (existing) {
      if (existing.quantity + 1 > product.stockQuantity) {
        alert(`Sirf ${product.stockQuantity} stock available hai!`);
        return;
      }
      setCart(
        cart.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity: 1,
          total: product.price,
          maxStock: product.stockQuantity,
        },
      ]);
    }
  };

  const updateQty = (productId: string, delta: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            if (newQty > item.maxStock) {
              alert(`Sirf ${item.maxStock} stock available hai!`);
              return item;
            }
            return newQty > 0 ? { ...item, quantity: newQty, total: newQty * item.price } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const tax = Math.round((subtotal * gstPercent) / 100);
  const grandTotal = subtotal + tax;

  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Pehle cart mein koi product add karein!");
    setLoading(true);
    const res = await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        customerPhone,
        items: cart,
        subtotal,
        tax,
        grandTotal,
        paymentMethod,
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (data.success) {
      setGeneratedInvoice(data.sale);
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      fetchProducts(); // Fresh stock update karein
    } else {
      alert("Error: " + data.error);
    }
  };

  const downloadPDF = () => {
    if (!generatedInvoice) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("SmartBiz - Tax Invoice", 14, 20);

    doc.setFontSize(11);
    doc.text(`Invoice No: ${generatedInvoice.invoiceNumber}`, 14, 32);
    doc.text(`Date: ${new Date(generatedInvoice.createdAt).toLocaleDateString()}`, 14, 38);
    doc.text(`Customer: ${generatedInvoice.customerName}`, 14, 44);
    if (generatedInvoice.customerPhone) {
      doc.text(`Phone: ${generatedInvoice.customerPhone}`, 14, 50);
    }
    doc.text(`Payment: ${generatedInvoice.paymentMethod}`, 14, 56);

    let y = 68;
    doc.setFontSize(11);
    doc.text("Item", 14, y);
    doc.text("Qty", 110, y);
    doc.text("Price", 135, y);
    doc.text("Total", 170, y);
    doc.line(14, y + 2, 195, y + 2);

    y += 10;
    generatedInvoice.items.forEach((item: any) => {
      doc.text(item.name, 14, y);
      doc.text(String(item.quantity), 110, y);
      doc.text(`Rs.${item.price}`, 135, y);
      doc.text(`Rs.${item.total}`, 170, y);
      y += 8;
    });

    doc.line(14, y + 2, 195, y + 2);
    y += 10;
    doc.text(`Subtotal: Rs.${generatedInvoice.subtotal}`, 140, y);
    y += 7;
    doc.text(`GST (${gstPercent}%): Rs.${generatedInvoice.tax}`, 140, y);
    y += 8;
    doc.setFontSize(13);
    doc.text(`Grand Total: Rs.${generatedInvoice.grandTotal}`, 140, y);

    doc.save(`${generatedInvoice.invoiceNumber}.pdf`);
  };

  // UPI Payment QR String
  const upiString = generatedInvoice
    ? `upi://pay?pa=smartbiz@upi&pn=SmartBiz&am=${generatedInvoice.grandTotal}&cu=INR&tn=${generatedInvoice.invoiceNumber}`
    : "";

  return (
    <div className="min-h-screen bg-slate-50 p-6 text-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/inventory" className="p-2 bg-white rounded-lg border hover:bg-slate-100">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ShoppingCart className="text-blue-600" /> SmartBiz POS Billing
            </h1>
          </div>
          <Link href="/inventory" className="bg-slate-800 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-900">
            ← Back to Inventory
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Available Products */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border">
            <h2 className="font-bold text-lg mb-4">Select Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map((prod) => (
                <div
                  key={prod._id}
                  onClick={() => addToCart(prod)}
                  className={`p-4 border rounded-xl cursor-pointer transition flex justify-between items-center ${
                    prod.stockQuantity > 0 ? "hover:border-blue-500 hover:bg-blue-50/40" : "opacity-50 cursor-not-allowed bg-slate-100"
                  }`}
                >
                  <div>
                    <p className="font-semibold">{prod.name}</p>
                    <p className="text-xs text-slate-500">SKU: {prod.sku} • Stock: {prod.stockQuantity}</p>
                  </div>
                  <span className="font-bold text-blue-600">₹{prod.price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Cart & Checkout */}
          <div className="bg-white p-6 rounded-xl shadow-sm border flex flex-col justify-between">
            <div>
              <h2 className="font-bold text-lg mb-4">Current Bill</h2>
              <div className="space-y-3 mb-4">
                <input
                  type="text"
                  placeholder="Customer Name (Optional)"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full border p-2 rounded-lg text-sm"
                />
                <input
                  type="text"
                  placeholder="Customer Phone (Optional)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full border p-2 rounded-lg text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="border p-2 rounded-lg text-sm flex-1"
                  >
                    <option value="UPI">UPI / QR</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                  </select>
                  <select
                    value={gstPercent}
                    onChange={(e) => setGstPercent(Number(e.target.value))}
                    className="border p-2 rounded-lg text-sm"
                  >
                    <option value={0}>GST 0%</option>
                    <option value={5}>GST 5%</option>
                    <option value={12}>GST 12%</option>
                    <option value={18}>GST 18%</option>
                  </select>
                </div>
              </div>

              {/* Cart Items */}
              <div className="divide-y max-h-60 overflow-y-auto mb-4 border-t border-b">
                {cart.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-400">Left side se item par click karke add karein</p>
                ) : (
                  cart.map((item) => (
                    <div key={item.productId} className="py-2.5 flex items-center justify-between text-sm">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-slate-500">₹{item.price} x {item.quantity}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateQty(item.productId, -1)} className="p-1 border rounded hover:bg-slate-100">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold">{item.quantity}</span>
                        <button onClick={() => updateQty(item.productId, 1)} className="p-1 border rounded hover:bg-slate-100">
                          <Plus className="w-3 h-3" />
                        </button>
                        <button onClick={() => updateQty(item.productId, -item.quantity)} className="text-red-500 ml-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <div className="space-y-1 text-sm mb-4">
                <div className="flex justify-between"><span>Subtotal:</span><span>₹{subtotal}</span></div>
                <div className="flex justify-between"><span>GST ({gstPercent}%):</span><span>₹{tax}</span></div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Grand Total:</span><span className="text-emerald-600">₹{grandTotal}</span>
                </div>
              </div>
              <button
                onClick={handleCheckout}
                disabled={loading || cart.length === 0}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Generating Bill..." : "Generate Invoice & Deduct Stock"}
              </button>
            </div>
          </div>
        </div>

        {/* Generated Invoice & QR Modal/Card */}
        {generatedInvoice && (
          <div className="mt-8 bg-white p-6 rounded-xl shadow-md border-2 border-emerald-500 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-emerald-600 font-bold text-lg mb-1">
                <CheckCircle className="w-6 h-6" /> Invoice Generated: {generatedInvoice.invoiceNumber}
              </div>
              <p className="text-sm text-slate-600 mb-3">
                Customer: <b>{generatedInvoice.customerName}</b> • Total Paid: <b>₹{generatedInvoice.grandTotal}</b> ({generatedInvoice.paymentMethod})
              </p>
              <button
                onClick={downloadPDF}
                className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg font-medium inline-flex items-center gap-2 hover:bg-emerald-700"
              >
                <FileDown className="w-5 h-5" /> Download PDF Invoice
              </button>
            </div>

            <div className="text-center bg-slate-50 p-4 rounded-xl border">
              <QRCodeCanvas value={upiString} size={110} />
              <p className="text-xs text-slate-500 mt-2 font-medium">Scan to Pay ₹{generatedInvoice.grandTotal}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
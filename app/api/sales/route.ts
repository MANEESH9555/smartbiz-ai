import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Sale from "@/models/Sale";
import Product from "@/models/Product";

// Saari sales history fetch karne ke liye (GET)
export async function GET() {
  try {
    await connectDB();
    const sales = await Sale.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, sales });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Naya Bill (Sale) banane aur stock kam karne ke liye (POST)
export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const { customerName, customerPhone, items, subtotal, tax, grandTotal, paymentMethod } = body;

    // 1. Check karein ki har item ka stock available hai ya nahi
    for (const item of items) {
      const dbProduct = await Product.findById(item.productId);
      if (!dbProduct) {
        return NextResponse.json({ success: false, error: `${item.name} inventory mein nahi mila` }, { status: 404 });
      }
      if (dbProduct.stockQuantity < item.quantity) {
        return NextResponse.json(
          { success: false, error: `${item.name} ka sirf ${dbProduct.stockQuantity} stock bacha hai!` },
          { status: 400 }
        );
      }
    }

    // 2. Har item ka stock database se kam karein
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stockQuantity: -item.quantity },
      });
    }

    // 3. Unique Invoice Number banayein aur Sale save karein
    const invoiceNumber = "INV-" + Date.now().toString().slice(-6);
    const sale = await Sale.create({
      invoiceNumber,
      customerName: customerName || "Walk-in Customer",
      customerPhone: customerPhone || "",
      items,
      subtotal,
      tax,
      grandTotal,
      totalAmount: grandTotal,
      paymentMethod: paymentMethod || "Cash",
    });

    return NextResponse.json({ success: true, sale }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
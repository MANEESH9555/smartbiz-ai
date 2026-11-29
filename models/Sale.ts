import mongoose, { Schema, models } from "mongoose";

const SaleSchema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    customerName: { type: String, default: "Walk-in Customer" },
    customerPhone: { type: String, default: "" },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: "Product" },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        total: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, required: true },
    tax: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    totalAmount: { type: Number },
    paymentMethod: { type: String, default: "Cash" },
  },
  { timestamps: true }
);

const Sale = models.Sale || mongoose.model("Sale", SaleSchema);
export default Sale;
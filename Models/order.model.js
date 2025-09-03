import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.ObjectId,
      ref: "Customer",
      required: true,
    },

    orderId: {
      type: String,
      required: [true, "Provide order ID"],
      unique: true,
    },

    cart: {
      type: mongoose.Schema.ObjectId,
      ref: "Cart",
    },

    paymentId: {
      type: String,
      default: "",
    },

    totalAmount: {
      type: Number,
      default: 0,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
    },

    deliveryAddress: {
      type: mongoose.Schema.ObjectId,
      ref: "Address",
    },

    deliveryStatus: {
      type: String,
      enum: ["Pending", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },

    invoiceReceipt: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const orderModel =
  mongoose.models.order || mongoose.model("Order", orderSchema);

export default orderModel;

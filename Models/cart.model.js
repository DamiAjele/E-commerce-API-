import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.ObjectId,
      ref: "Product",
      required: true,
    },

    customer: {
      type: mongoose.Schema.ObjectId,
      ref: "Customer",
      required: true,
    },

    quantity: {
      type: Number,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const cartModel = mongoose.models.cart || mongoose.model("Cart", cartSchema);

export default cartModel;

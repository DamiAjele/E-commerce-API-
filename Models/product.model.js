import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },

    image: {
      type: Array,
    },

    category: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "Category",
      },
    ],

    subCategory: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "Subcategory",
      },
    ],

    unit: {
      type: String,
      default: "",
    },

    stock: {
      type: String,
      enum: ["In Stock", "Out of Stock"],
      default: "",
    },

    price: {
      type: Number,
      default: null,
    },

    discount: {
      type: Number,
      default: null,
    },

    description: {
      type: String,
    },

    moreDetails: {
      type: Object,
      default: {},
    },

    admin: {
      type: mongoose.Schema.ObjectId,
      ref: "Customer",
    },

    publish: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const productModel =
  mongoose.models.product || mongoose.model("Product", productSchema);

export default productModel;

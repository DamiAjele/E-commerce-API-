import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    addressLine: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      default: "",
    },

    state: {
      type: String,
      default: "",
    },

    zipCode: {
      type: String,
    },

    country: {
      type: String,
    },

    mobile: {
      type: Number,
      default: null,
    },

    customer: {
      type: mongoose.Schema.ObjectId,
      ref: "Customer",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const addressModel =
  mongoose.models.address || mongoose.model("Address", addressSchema);

export default addressModel;

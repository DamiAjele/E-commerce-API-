import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.ObjectId,
      ref: "Customer",
    },

    otpHash: {
      type: String,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const otpModel = mongoose.models.otp || mongoose.model("Otp", otpSchema);

export default otpModel;

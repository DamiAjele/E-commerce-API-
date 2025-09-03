import mongoose from "mongoose";
import bcrypt from "bcrypt";
import validator from "validator";

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: [validator.isEmail, "Please provide a valid email address"],
    },

    password: {
      type: String,
      required: true,
    },

    avatar: {
      type: String,
      default: "",
    },

    mobile: {
      type: Number,
      default: null,
    },

    refreshToken: {
      type: String,
      default: "",
    },

    verifyEmail: {
      type: Boolean,
      default: false,
    },

    lastLoginDate: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive", "Suspended"],
      default: "Active",
    },

    addressDetails: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "Address",
      },
    ],

    shoppingCart: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "Cart",
      },
    ],

    orderHistory: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "Order",
      },
    ],

    forgotPasswordOtp: {
      type: String,
      default: null,
    },

    forgotPasswordExpiry: {
      type: Date,
      default: "",
    },

    role: {
      type: String,
      enum: ["CUSTOMER", "ADMIN"],
      default: "CUSTOMER",
    },
  },
  {
    timestamps: true,
  }
);

// Hash the password before saving to the database
customerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  // Hash the password before saving
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Hash the updated password before saving to database
customerSchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate();
  if (update.password) {
    const salt = await bcrypt.genSalt(10);
    update.password = await bcrypt.hash(update.password, salt);
    this.setUpdate(update);
  }
  next();
});

// Match customer entered password during login with hashed password in the database
customerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const customerModel =
  mongoose.models.customer || mongoose.model("Customer", customerSchema);

export default customerModel;

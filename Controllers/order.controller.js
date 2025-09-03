import orderModel from "../Models/order.model.js";
import cartModel from "../Models/cart.model.js";
import addressModel from "../Models/address.model.js";
import customerModel from "../Models/customer.model.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

//Create order (And initialize payment on paystack)
export const createOrder = async (req, res) => {
  try {
    const { email, totalAmount } = req.body;
    const customer = req.user;
    console.log(customer);

    if (!totalAmount) {
      return res.status(400).json({
        message: "Provide an amount",
        success: false,
        error: true,
      });
    }

    // Find product
    const cart = await cartModel.findOne({ customer: customer._id });
    if (!cart) {
      return res
        .status(404)
        .json({ message: "Cart not found", success: false, error: true });
    }

    // find Address
    const deliveryAddress = await addressModel.findOne({
      customer: customer._id,
    });
    if (!deliveryAddress) {
      return res
        .status(404)
        .json({ message: "Address not found", success: false, error: true });
    }

    // Initialize paystack payment
    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          amount: totalAmount * 100, // Paystack makes use of the ISO 4217 format for currency codes. When sending an amount, it must be sent in the subunit of that currency(kobo) * 100.
          currency: "NGN",
        }),
      }
    );

    const data = await paystackResponse.json();

    if (!data.status) {
      return res.status(400).json({
        message: data.message,
        success: false,
        error: true,
      });
    }

    const { reference, authorization_url } = data.data;

    //Save new order in DB
    const newOrder = new orderModel({
      customer: customer._id,
      orderId: new mongoose.Types.ObjectId().toString(), // A simple way to generate a unique ID for orders
      cart: cart._id,
      totalAmount,
      deliveryAddress: deliveryAddress._id,
      paymentId: reference,
    });

    await newOrder.save();

    // Modify Customer Account
    await customerModel.findOneAndUpdate(
      { _id: customer._id },
      { $push: { orderHistory: newOrder._id } },
      { new: true }
    );

    res.status(201).json({
      success: true,
      message: "Order created successfully.",
      order: newOrder,
      authorization_url, // payment checkout URL: This redirects users to paystack payment window for users to make payment
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
};

// Verify Payment from paystack (After users have made payment through paystack payment window)
export const verifyPayment = async (req, res) => {
  try {
    const { orderId } = req.query;
    const { reference } = req.body;
    const customer = req.user;
    console.log(customer);

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const data = await response.json();

    if (!data.status) {
      return res.status(400).json({
        message: data.message,
        success: false,
        error: true,
      });
    }

    const status = data.data.status; // shows if payment was a success or failed

    //Update order
    const order = await orderModel.findByIdAndUpdate(
      orderId,
      {
        $set: {
          paymentId: reference,
          paymentStatus: status,
        },
      },
      { new: true }
    );

    // update Customer Account
    await customerModel.findOneAndUpdate(
      { _id: customer._id },
      { $set: { orderHistory: orderId } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Payment verified",
      data: order,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
};

// Send Invoice receipt
export const sendInvoice = async (req, res) => {
  try {
    const { orderId } = req.query;

    //find order
    const order = await orderModel.findById(orderId).populate("customer");
    if (!order) {
      return res.status(404).json({
        message: "Order not found",
        success: false,
        error: true,
      });
    }

    // Generate custom invoice ID
    const invoiceId = `INV-${Date.now()}`;

    // Save invoice to order
    order.invoiceReceipt = invoiceId;
    await order.save();

    // Modify Customer Account
    await customerModel.findOneAndUpdate(
      { orderHistory: orderId },
      { $set: { orderHistory: orderId } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Invoice saved and sent successfully",
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
};

// get Specific Order (viewed only by the customer who made the order)
export const getSingleOrder = async (req, res) => {
  try {
    const { orderId } = req.query;
    const customer = req.user._id;

    const isCustomer = await customerModel.findById(customer);

    if (!isCustomer || isCustomer.role === "ADMIN") {
      return res.status(400).json({
        message: "Access denied. Please log in",
        success: false,
        error: true,
      });
    }

    // find order
    const getOrder = await orderModel.findOne({ _id: orderId });
    if (!getOrder) {
      return res.status(404).json({
        message: "Order not found",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: getOrder,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
};

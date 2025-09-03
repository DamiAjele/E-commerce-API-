import customerModel from "../Models/customer.model.js";
import orderModel from "../Models/order.model.js";
import generateAcessToken from "../Utils/generateAccessToken.js";
import generateRefreshToken from "../Utils/generateRefreshToken.js";

// Admin Login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Provide email and password",
        error: true,
      });
    }

    const admin = await customerModel.findOne({ email });
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not available",
        error: true,
      });
    }

    if (admin.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Admin not available",
        error: true,
      });
    }

    if (admin.role !== "ADMIN") {
      return res.status(400).json({
        message: "Access denied. Admin only",
        success: false,
        error: true,
      });
    }

    //check if password matches
    const isPasswordMatch = await admin.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
        error: true,
      });
    }

    const cookiesOptionsForAccessToken = {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 1 * 60 * 60 * 1000, // 1 hour
    };

    const cookiesOptionsForRefreshToken = {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    const accessToken = generateAcessToken(admin._id);
    const refreshToken = await generateRefreshToken(admin._id);

    res.cookie("accessToken", accessToken, cookiesOptionsForAccessToken);
    res.cookie("refreshToken", refreshToken, cookiesOptionsForRefreshToken);

    return res.status(200).json({
      success: true,
      message: "Admin logged in successfully",
      data: {
        accessToken,
        refreshToken,
      },
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// Admin Logout
export const adminLogout = async (req, res) => {
  try {
    const admin = req.user._id;

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: "Admin ID required",
        error: true,
      });
    }

    if (admin.role === "CUSTOMER") {
      return res.status(400).json({
        success: false,
        message: "Access denied. admin only",
        error: true,
      });
    }
    const cookiesOptionsForAccessToken = {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    };

    const cookiesOptionsForRefreshToken = {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    res.clearCookie("accessToken", cookiesOptionsForAccessToken);
    res.clearCookie("refreshToken", cookiesOptionsForRefreshToken);

    const removeRefreshToken = await customerModel.findByIdAndUpdate(
      { _id: admin },
      { refreshToken: "" }
    );

    return res.status(200).json({
      success: true,
      message: "Admin logged out successfully",
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// View all orders
export const getAllOrders = async (req, res) => {
  try {
    const admin = req.user._id;

    const isAdmin = await customerModel.findById(admin);

    if (isAdmin.role === "CUSTOMER") {
      return res.status(400).json({
        message: "Access denied. Admin only",
        success: false,
        error: true,
      });
    }

    // find orders
    const allOrders = await orderModel.find().populate("customer");
    if (!allOrders) {
      return res.status(404).json({
        message: "Orders not found or available",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: allOrders,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// Update delivery Status
export const updateDeliveryStatus = async (req, res) => {
  try {
    const { orderId } = req.query;
    const { status } = req.body;
    const admin = req.user._id;

    const isAdmin = await customerModel.findById(admin);

    if (isAdmin.role === "CUSTOMER") {
      return res.status(400).json({
        message: "Access denied. Admin only",
        success: false,
        error: true,
      });
    }

    const validStatuses = ["Pending", "Shipped", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery status",
      });
    }

    const order = await orderModel.findByIdAndUpdate(
      orderId,
      { deliveryStatus: status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Modify Customer Account
    await customerModel.findOneAndUpdate(
      { orderHistory: orderId },
      { $set: { orderHistory: orderId } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

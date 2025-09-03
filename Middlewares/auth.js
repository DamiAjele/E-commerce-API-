import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const auth = (req, res, next) => {
  try {
    const token = req.cookies.accessToken || req.cookies.refreshToken;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Log into your account",
        error: true,
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
        error: true,
      });
    }

    // Customers data
    req.user = {
      _id: decoded._id,
    };
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// Middleware to check if the user is an admin
export const isAdmin = async (req, res, next) => {
  const user = req.user;

  if (user.role === "CUSTOMER") {
    return res.status(400).json({
      message: "Access denied. Admins Only",
      success: true,
      error: true,
    });
  }

  next();
};

import {
  registerCustomer,
  verifyCustomerEmail,
  resendVerificationEmail,
  loginCustomer,
  logoutCustomer,
  uploadCustomerAvatar,
  updateCustomerDetails,
  forgotPassword,
  resetPassword,
} from "../Controllers/customer.controller.js";
import { auth } from "../Middlewares/auth.js";
import upload from "../Middlewares/multer.js";
import express from "express";

const customerRoutes = express.Router();

customerRoutes.post("/register", registerCustomer);
customerRoutes.post("/verify-email", verifyCustomerEmail);
customerRoutes.post("/resend-verification-email", resendVerificationEmail);
customerRoutes.post("/login", loginCustomer);
customerRoutes.post("/logout", auth, logoutCustomer);
customerRoutes.put(
  "/upload-avatar",
  auth,
  upload.single("avatar"),
  uploadCustomerAvatar
);

customerRoutes.put("/update-details", auth, updateCustomerDetails);
customerRoutes.put("/forgot-password", forgotPassword);
customerRoutes.put("/password-reset", resetPassword);

export default customerRoutes;

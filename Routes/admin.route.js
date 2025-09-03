import express from "express";
import {
  adminLogin,
  adminLogout,
  getAllOrders,
  updateDeliveryStatus,
} from "../Controllers/admin.controller.js";
import { auth, isAdmin } from "../Middlewares/auth.js";

const adminRoutes = express.Router();

adminRoutes.post("/admin-login", adminLogin);
adminRoutes.post("/admin-logout", auth, isAdmin, adminLogout);
adminRoutes.get("/get-all-order", auth, isAdmin, getAllOrders);
adminRoutes.put("/delivery-status", auth, isAdmin, updateDeliveryStatus);

export default adminRoutes;

import express from "express";
import {
  createOrder,
  verifyPayment,
  sendInvoice,
  getSingleOrder,
} from "../Controllers/order.controller.js";
import { auth } from "../Middlewares/auth.js";

const orderRoutes = express.Router();

orderRoutes.post("/create-order", auth, createOrder);
orderRoutes.post("/verify-payment", auth, verifyPayment);
orderRoutes.post("/invoice", sendInvoice);
orderRoutes.get("/get-order", auth, getSingleOrder);

export default orderRoutes;

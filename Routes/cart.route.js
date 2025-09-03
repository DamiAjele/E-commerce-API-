import express from "express";
import {
  addCart,
  updateCart,
  deleteCart,
  getCart,
} from "../Controllers/cart.controller.js";
import { auth } from "../Middlewares/auth.js";

const cartRoutes = express.Router();

cartRoutes.post("/add-cart", auth, addCart);
cartRoutes.put("/update-cart", auth, updateCart);
cartRoutes.delete("/delete-cart", auth, deleteCart);
cartRoutes.get("/get-cart", auth, getCart);

export default cartRoutes;

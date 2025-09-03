import express from "express";
import {
  addProduct,
  updateProduct,
  getAllProducts,
  getSingleProduct,
  deleteProduct,
} from "../Controllers/product.controller.js";
import { auth, isAdmin } from "../Middlewares/auth.js";
import upload from "../Middlewares/multer.js";

const productRoutes = express.Router();

productRoutes.post(
  "/add-product",
  upload.array("image", 12),
  auth,
  isAdmin,
  addProduct
);

productRoutes.put(
  "/update-product",
  upload.array("image", 12),
  auth,
  isAdmin,
  updateProduct
);

productRoutes.get("/get-all-product", auth, isAdmin, getAllProducts);
productRoutes.get("/get-single-product", auth, isAdmin, getSingleProduct);
productRoutes.delete("/delete-product", auth, isAdmin, deleteProduct);

export default productRoutes;

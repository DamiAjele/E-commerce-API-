import express from "express";
import {
  addCategory,
  getAllCategories,
  getSingleCategory,
  updateCategory,
  deleteCategory,
} from "../Controllers/category.controller.js";
import { auth, isAdmin } from "../Middlewares/auth.js";
import upload from "../Middlewares/multer.js";

const categoryRoutes = express.Router();

categoryRoutes.post(
  "/add-category",
  auth,
  isAdmin,
  upload.single("image"),
  addCategory
);

categoryRoutes.get("/get-all-categories", auth, isAdmin, getAllCategories);
categoryRoutes.get("/get-single-category", auth, isAdmin, getSingleCategory);
categoryRoutes.put(
  "/update-category",
  upload.single("image"),
  auth,
  isAdmin,
  updateCategory
);

categoryRoutes.delete("/delete-category", auth, isAdmin, deleteCategory);

export default categoryRoutes;

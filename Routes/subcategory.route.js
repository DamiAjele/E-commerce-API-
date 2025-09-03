import express from "express";
import {
  addSubCategory,
  updateSubCategory,
  getAllSubCategories,
  getSingleSubCategory,
  deleteSubCategory,
} from "../Controllers/subcategory.controller.js";
import { auth, isAdmin } from "../Middlewares/auth.js";
import upload from "../Middlewares/multer.js";

const subCategoryRoutes = express.Router();

subCategoryRoutes.post(
  "/add-subcategory",
  upload.single("image"),
  auth,
  isAdmin,
  addSubCategory
);

subCategoryRoutes.put(
  "/update-subcategory",
  upload.single("image"),
  auth,
  isAdmin,
  updateSubCategory
);

subCategoryRoutes.get(
  "/get-all-subcategory",
  auth,
  isAdmin,
  getAllSubCategories
);

subCategoryRoutes.get(
  "/get-single-subcategory",
  auth,
  isAdmin,
  getSingleSubCategory
);

subCategoryRoutes.delete(
  "/delete-subcategory",
  auth,
  isAdmin,
  deleteSubCategory
);

export default subCategoryRoutes;

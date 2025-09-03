import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import customerRoutes from "./Routes/customer.route.js";
import categoryRoutes from "./Routes/category.route.js";
import adminRoutes from "./Routes/admin.route.js";
import subCategoryRoutes from "./Routes/subcategory.route.js";
import productRoutes from "./Routes/product.route.js";
import addressRoutes from "./Routes/address.route.js";
import cartRoutes from "./Routes/cart.route.js";
import orderRoutes from "./Routes/order.route.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors());

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((error) => {
    console.error("Error connecting to mongodb, error");
  });

//Routes
app.get("/", (req, res) => {
  res.send("E-commerce API is working!");
});
app.use("/api/customers", customerRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/subcategories", subCategoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/order", orderRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

import express from "express";
import {
  addAddress,
  updateAddress,
  deleteAddress,
} from "../Controllers/address.controllers.js";
import { auth } from "../Middlewares/auth.js";

const addressRoutes = express.Router();

addressRoutes.post("/add-address", auth, addAddress);
addressRoutes.put("/update-address", auth, updateAddress);
addressRoutes.delete("/delete-address", auth, deleteAddress);

export default addressRoutes;

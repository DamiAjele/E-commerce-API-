import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import customerModel from "../Models/customer.model.js";
dotenv.config();

const generateRefreshToken = async (user) => {
  const token = jwt.sign({ _id: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  const updateRefreshToken = await customerModel.updateOne(
    { _id: user },
    { refreshToken: token }
  );

  return token;
};

export default generateRefreshToken;

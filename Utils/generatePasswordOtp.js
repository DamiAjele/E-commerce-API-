import crypto from "crypto";

export const generatePasswordOtp = (length = 4) => {
  return Math.floor(1000 + Math.random() * 9000).toString(); // it creates a number between 1000 to 9999
};

export const hashOtp = (token, secret) => {
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
};

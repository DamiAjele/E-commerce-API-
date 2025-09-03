import streamifier from "streamifier";
import cloudinary from "../Config/cloudinaryConfig.js";

const uploadImageCloudinary = async (image) => {
  if (!image || !image.buffer) {
    throw new Error("No image buffer found");
  }

  const uploadImage = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "ecommerce" },
      (error, uploadResult) => {
        if (error) return reject(error);
        return resolve(uploadResult);
      }
    );
    streamifier.createReadStream(image.buffer).pipe(stream);
  });

  return uploadImage;
};

export default uploadImageCloudinary;

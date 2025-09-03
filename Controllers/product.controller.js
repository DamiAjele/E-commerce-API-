import categoryModel from "../Models/category.model.js";
import productModel from "../Models/product.model.js";
import subCategoryModel from "../Models/subcategory.model.js";
import uploadImageCloudinary from "../Utils/uploadImageCloudinary.js";

//Add Product
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      subCategory,
      unit,
      stock,
      price,
      discount,
      description,
      moreDetails,
    } = req.body;
    const images = req.files;
    const admin = req.user._id;

    if (
      !name ||
      !category ||
      !subCategory ||
      !unit ||
      !stock ||
      !price ||
      !discount ||
      !description ||
      !moreDetails
    ) {
      return res.status(400).json({
        message: "All fields required",
        success: false,
        error: true,
      });
    }

    const isCategory = await categoryModel.findOne({ name: category });
    if (!isCategory) {
      return res.status(400).json({
        message: "Category does not exist",
        success: false,
        error: true,
      });
    }

    const isSubCategory = await subCategoryModel.findOne({ name: subCategory });
    if (!isSubCategory) {
      return res.status(400).json({
        message: "Subcategory does not exist",
        success: false,
        error: true,
      });
    }

    const validStock = ["In Stock", "Out of Stock"];
    if (!validStock.includes(stock)) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock",
      });
    }

    //Upload to Cloudinary
    const uploadPromises = images.map((img) => uploadImageCloudinary(img));
    const uploadedImages = await Promise.all(uploadPromises);

    const product = new productModel({
      name,
      image: uploadedImages.map((image) => image.secure_url),
      category: isCategory._id,
      subCategory: isSubCategory._id,
      unit,
      stock,
      price,
      discount,
      description,
      moreDetails,
      admin: admin,
    });

    await product.save();

    return res.status(201).json({
      success: true,
      message: "Product added successfully",
      data: product,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
};

// Update Product
export const updateProduct = async (req, res) => {
  try {
    const { productId } = req.query;
    const {
      name,
      category,
      subCategory,
      unit,
      stock,
      price,
      discount,
      description,
      moreDetails,
    } = req.body;
    const images = req.files;
    const admin = req.user._id;
    console.log(admin);

    const updateFields = {};
    if (name) {
      updateFields.name = name;
    }

    if (unit) {
      updateFields.unit = unit;
    }

    if (stock) {
      const validStock = ["In Stock", "Out of Stock"];
      if (!validStock.includes(stock)) {
        return res.status(400).json({
          success: false,
          message: "Invalid stock",
        });
      }
      updateFields.stock = stock;
    }

    if (price) {
      updateFields.price = price;
    }

    if (discount) {
      updateFields.discount = discount;
    }

    if (description) {
      updateFields.description = description;
    }

    if (moreDetails) {
      updateFields.moreDetails = moreDetails;
    }

    if (images) {
      const uploadPromises = images.map((img) => uploadImageCloudinary(img));
      const uploadedImages = await Promise.all(uploadPromises);

      updateFields.images = uploadedImages.map((image) => image.secure_url);
    }

    if (category) {
      const isCategory = await categoryModel.findOne({
        name: category,
      });
      if (!isCategory) {
        return res.status(400).json({
          message: "Category does not exist",
          success: false,
          error: true,
        });
      }

      updateFields.category = isCategory._id;
    }

    if (subCategory) {
      const isSubCategory = await subCategoryModel.findOne({
        name: subCategory,
      });
      if (!isSubCategory) {
        return res.status(400).json({
          message: "Subcategory does not exist",
          success: false,
          error: true,
        });
      }

      updateFields.category = isSubCategory._id;
    }

    const updatedProduct = await productModel.findByIdAndUpdate(
      productId,
      updateFields,
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Product Updated Successfully",
      data: updatedProduct,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
};

// Get All Products
export const getAllProducts = async (req, res) => {
  try {
    const admin = req.user._id;

    const getProducts = await productModel.find({ admin: admin });
    if (!getProducts) {
      return res.status(404).json({
        message: "No Products available",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: getProducts,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
};

//Get Single Product
export const getSingleProduct = async (req, res) => {
  try {
    const { productId } = req.query;
    const admin = req.user._id;
    console.log(admin);

    const singleProduct = await productModel
      .findById(productId)
      .populate("category")
      .populate("subCategory");
    if (!singleProduct) {
      return res.status(404).json({
        message: "No product available",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: singleProduct,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
};

// Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.query;
    const admin = req.user._id;
    console.log(admin);

    const deletedProduct = await productModel.findByIdAndDelete(productId);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
};

import categoryModel from "../Models/category.model.js";
import uploadImageCloudinary from "../Utils/uploadImageCloudinary.js";
import subCategoryModel from "../Models/subcategory.model.js";

// Add Category
export const addCategory = async (req, res) => {
  try {
    const admin = req.user._id;
    const { name } = req.body;
    const image = req.file;

    if (!admin) {
      return res.status(400).json({
        message: "Not available",
        success: false,
        error: true,
      });
    }

    if (!name || !image) {
      return res.status(400).json({
        message: "Enter required fields",
        success: false,
        error: true,
      });
    }

    // upload to cloudinary
    const upload = await uploadImageCloudinary(image);

    // save to DB
    const newCategory = new categoryModel({
      name,
      image: upload.secure_url,
      admin: admin,
    });

    await newCategory.save();

    return res.status(201).json({
      message: "Category added",
      data: newCategory,
      success: true,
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

// Get All Categories
export const getAllCategories = async (req, res) => {
  try {
    const admin = req.user._id;

    if (!admin) {
      return res.status(400).json({
        message: "Admin not available",
        success: true,
        error: true,
      });
    }

    const getCategory = await categoryModel.find({ admin: admin });
    if (!getCategory) {
      return res.status(400).json({
        message: "Category not available",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: getCategory,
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

// Get Single Category
export const getSingleCategory = async (req, res) => {
  try {
    const { categoryId } = req.query;
    const admin = req.user._id;
    console.log(admin);

    const singleCategory = await categoryModel.findById(categoryId);
    if (!singleCategory) {
      return res.status(400).json({
        message: "Category not found",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: singleCategory,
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

// Update Category
export const updateCategory = async (req, res) => {
  try {
    const { categoryId } = req.query;
    const { name } = req.body;
    const image = req.file;
    const admin = req.user._id;
    console.log(admin);

    const updateFields = {};
    if (name) {
      updateFields.name = name;
    }
    if (image) {
      const upload = await uploadImageCloudinary(image);
      updateFields.image = upload.secure_url;
    }

    const updatedCategory = await categoryModel.findByIdAndUpdate(
      categoryId,
      updateFields,
      { new: true }
    );

    return res.status(200).json({
      success: true,
      data: updatedCategory,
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

// Delete Category
export const deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.query;
    const admin = req.user._id;
    console.log(admin);

    const deletedCategory = await categoryModel.findByIdAndDelete(categoryId);
    if (!deletedCategory) {
      return res.status(400).json({
        message: "No category found",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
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

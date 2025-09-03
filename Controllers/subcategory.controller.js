import subCategoryModel from "../Models/subcategory.model.js";
import categoryModel from "../Models/category.model.js";
import uploadImageCloudinary from "../Utils/uploadImageCloudinary.js";

// Add Subcategory
export const addSubCategory = async (req, res) => {
  try {
    const admin = req.user._id;
    const { name, category } = req.body;
    const image = req.file;

    if (!name || !image || !category) {
      return res.status(400).json({
        message: "Provide required fields",
        success: false,
        error: true,
      });
    }

    const isCategory = await categoryModel.findOne({ name: category });
    if (!category) {
      return res.status(400).json({
        message: "Category not found",
        success: false,
        error: true,
      });
    }

    const upload = await uploadImageCloudinary(image);

    const newSubCategory = new subCategoryModel({
      name,
      image: upload.secure_url,
      category: isCategory._id,
      admin: admin,
    });

    await newSubCategory.save();

    //modify category
    await categoryModel.findOneAndUpdate(
      { _id: isCategory._id },
      { $push: { subCategories: newSubCategory._id } },
      { new: true }
    );

    return res.status(201).json({
      success: true,
      message: "Subcategory added successfully",
      data: newSubCategory,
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

// Update Subcategory
export const updateSubCategory = async (req, res) => {
  try {
    const { subCategoryId } = req.query;
    const { name, category } = req.body;
    const image = req.file;
    const admin = req.user;
    console.log(admin);

    const updateFields = {};
    if (name) {
      updateFields.name = name;
    }
    if (image) {
      const upload = await uploadImageCloudinary(image);
      updateFields.image = upload.secure_url;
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

    const updatedSubCategory = await subCategoryModel.findByIdAndUpdate(
      subCategoryId,
      updateFields,
      { new: true }
    );

    // Modify category
    await categoryModel.findOneAndUpdate(
      { name: category },
      { $push: { subCategories: updatedSubCategory._id } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Subcategory updated successfully",
      data: updatedSubCategory,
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

// Get all subcategories
export const getAllSubCategories = async (req, res) => {
  try {
    const admin = req.user._id;

    const allSubCategories = await subCategoryModel
      .find({ admin: admin })
      .populate("category");
    if (!allSubCategories) {
      return res.status(400).json({
        message: "No category found",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: allSubCategories,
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

// Get single subcategory
export const getSingleSubCategory = async (req, res) => {
  try {
    const { subCategoryId } = req.query;
    const admin = req.user._id;
    console.log(admin);

    const singleSubCategory = await subCategoryModel.findById(subCategoryId);
    if (!singleSubCategory) {
      return res.status(400).json({
        message: "No Subcategory found",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: singleSubCategory,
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

// Delete subcategory
export const deleteSubCategory = async (req, res) => {
  try {
    const { subCategoryId } = req.query;
    const admin = req.user._id;
    console.log(admin);

    const deletedSubCategory = await subCategoryModel.findByIdAndDelete(
      subCategoryId
    );

    // Modify Category
    await categoryModel.findOneAndUpdate(
      { subCategories: subCategoryId },
      { $pull: { subCategories: subCategoryId } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Subcategory deleted successfully",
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

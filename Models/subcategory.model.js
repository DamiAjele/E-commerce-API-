import mongoose from "mongoose";

const subCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    category: {
      type: mongoose.Schema.ObjectId,
      ref: "Category",
      required: true,
    },

    admin: {
      type: mongoose.Schema.ObjectId,
      ref: "Customer",
    },
  },
  {
    timestamps: true,
  }
);

const subCategoryModel = mongoose.model("Subcategory", subCategorySchema);

export default subCategoryModel;

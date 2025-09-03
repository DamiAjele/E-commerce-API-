import cartModel from "../Models/cart.model.js";
import productModel from "../Models/product.model.js";
import customerModel from "../Models/customer.model.js";

// Add Cart by customer
export const addCart = async (req, res) => {
  try {
    const { product, quantity } = req.body;
    const customer = req.user._id;

    //Check if Product exists
    const productExists = await productModel.findOne({ name: product });
    if (!productExists) {
      return res.status(400).json({
        message: "Out of Stock",
        success: false,
        error: true,
      });
    }

    const cart = new cartModel({
      product: productExists._id,
      quantity,
      customer: customer,
    });

    await cart.save();

    //Modify Customer account
    await customerModel.findOneAndUpdate(
      { _id: customer },
      { $push: { shoppingCart: cart._id } },
      { new: true }
    );

    return res.status(201).json({
      success: true,
      message: "cart added successfully",
      data: cart,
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

// Update item in cart by customer
export const updateCart = async (req, res) => {
  try {
    const { cartId } = req.query;
    const { product, quantity } = req.body;
    const customer = req.user._id;

    const updateFields = {};
    if (product) {
      const productExists = await productModel.findOne({ name: product });
      if (!productExists) {
        return res.status(400).json({
          message: "Out of Stock",
          success: false,
          error: true,
        });
      }
      updateFields.product = productExists._id;
    }
    if (quantity) updateFields.quantity = quantity;

    const updatedCart = await cartModel.findByIdAndUpdate(
      cartId,
      updateFields,
      { new: true }
    );

    //modify customer account
    await customerModel.findOneAndUpdate(
      { _id: customer },
      { $set: { shoppingCart: updatedCart._id } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Cart updated successfully",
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

// Delete Cart by customer
export const deleteCart = async (req, res) => {
  try {
    const { cartId } = req.query;
    const customer = req.user._id;
    console.log(customer);

    const deletedCart = await cartModel.findByIdAndDelete(cartId);

    //Modify Customer account
    await customerModel.findOneAndUpdate(
      { shoppingCart: cartId },
      { $pull: { shoppingCart: cartId } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Cart deleted successfully",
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

// Get Cart by customer
export const getCart = async (req, res) => {
  try {
    const customer = req.user._id;

    const cart = await cartModel.findOne({ customer: customer });
    if (!cart) {
      return res.status(400).json({
        message: "cart empty",
        success: false,
        error: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: cart,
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

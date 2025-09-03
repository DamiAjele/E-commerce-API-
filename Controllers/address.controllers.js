import addressModel from "../Models/address.model.js";
import customerModel from "../Models/customer.model.js";

//Add Address by Customer
export const addAddress = async (req, res) => {
  try {
    const { addressLine, city, state, zipCode, country, mobile } = req.body;
    const customer = req.user._id;

    if (!addressLine || !city || !state || !zipCode || !country || !mobile) {
      return res.status(400).json({
        message: "All fields required",
        success: false,
        error: true,
      });
    }

    const address = new addressModel({
      addressLine,
      city,
      state,
      zipCode,
      country,
      mobile,
      customer: customer,
    });

    await address.save();

    //Modify Address field in the Customer Model
    await customerModel.findOneAndUpdate(
      { _id: customer },
      { $push: { addressDetails: address._id } },
      { new: true }
    );

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      data: address,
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

// Update Address by Customer
export const updateAddress = async (req, res) => {
  try {
    const { addressId } = req.query;
    const { addressLine, city, state, zipCode, country, mobile } = req.body;
    const customer = req.user._id;
    console.log(customer);

    if (!addressId) {
      return res.status(400).json({
        message: "Address not found",
        success: false,
        error: true,
      });
    }

    const updateFields = {};
    if (addressLine) updateFields.addressLine = addressLine;
    if (city) updateFields.city = city;
    if (state) updateFields.state = state;
    if (zipCode) updateFields.zipCode = zipCode;
    if (country) updateFields.country = country;
    if (mobile) updateFields.mobile = mobile;

    const updatedAddress = await addressModel.findByIdAndUpdate(
      addressId,
      updateFields,
      { new: true }
    );

    // Modify Address field in Customer Model
    await customerModel.findOneAndUpdate(
      { _id: customer },
      { $push: { addressDetails: updatedAddress._id } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: updatedAddress,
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

// Delete Address by Customer
export const deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.query;
    const customer = req.user._id;
    console.log(customer);

    const deletedAddress = await addressModel.findByIdAndDelete(addressId);

    //modify Customer account
    await customerModel.findOneAndUpdate(
      { addressDetails: addressId },
      { $pull: { addressDetails: addressId } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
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

import customerModel from "../Models/customer.model.js";
import otpModel from "../Models/otp.model.js";
import validator from "validator";
import sendEmail from "../Config/sendEmail.js";
import verifyEmailTemplate from "../Utils/verifyEmailTemplate.js";
import generateAcessToken from "../Utils/generateAccessToken.js";
import generateRefreshToken from "../Utils/generateRefreshToken.js";
import uploadImageCloudinary from "../Utils/uploadImageCloudinary.js";
import forgotPasswordTemplate from "../Utils/forgotPasswordTemplate.js";
import passwordChangedTemplate from "../Utils/passwordChangedEmailTemp.js";
import dotenv from "dotenv";
import { generatePasswordOtp, hashOtp } from "../Utils/generatePasswordOtp.js";
dotenv.config();

// Register Customer
export const registerCustomer = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Provide name, email, and password",
        error: true,
      });
    }

    // Check if customer already exists
    const existingCustomer = await customerModel.findOne({ email });
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        message: "Customer already exists",
        error: true,
      });
    }

    // Validating email format
    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format. Enter a valid email address",
        error: true,
      });
    }

    // Validating password strength
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
        error: true,
      });
    }

    // Create new customer
    const newCustomer = new customerModel({
      name,
      email,
      password,
    });

    await newCustomer.save();

    // Get email verification message immediately after registration
    const verifyEmailUrl = `${process.env.EMAIL_WEBPAGE}/verify-email?code=${newCustomer?._id}`;
    const verificationEmail = await sendEmail({
      sendTo: email,
      subject: "Verify Email",
      html: verifyEmailTemplate({
        name: `${name}`,
        url: verifyEmailUrl,
      }),
    });

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully",
      data: newCustomer,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// Verify Customer Email
export const verifyCustomerEmail = async (req, res) => {
  try {
    const { code } = req.body;

    const customer = await customerModel.findOne({ _id: code });
    if (!customer) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification code",
        error: true,
      });
    }

    const updatedCustomer = await customerModel.updateOne(
      { _id: code },
      { verifyEmail: true }
    );

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
      data: updatedCustomer,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

export const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
        error: true,
      });
    }
    const customer = await customerModel.findOne({ email });
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
        error: true,
      });
    }
    if (customer.verifyEmail) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified",
        error: true,
      });
    }
    const verifyEmailUrl = `${process.env.EMAIL_WEBPAGE}/verify-email?code=${customer._id}`;
    const verificationEmail = await sendEmail({
      sendTo: email,
      subject: "Verify Email",
      html: verifyEmailTemplate({
        name: customer.name,
        url: verifyEmailUrl,
      }),
    });

    return res.status(200).json({
      success: true,
      message: "Verification email sent successfully",
      data: verificationEmail,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// Login Customers
export const loginCustomer = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Provide email and password",
        error: true,
      });
    }

    const customer = await customerModel.findOne({ email });
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not registered",
        error: true,
      });
    }

    if (customer.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Customer account is not active. Contact Admin",
        error: true,
      });
    }

    if (customer.role !== "CUSTOMER") {
      return res.status(400).json({
        message: "Access denied. Customers only",
        success: false,
        error: true,
      });
    }
    //check if password matches
    const isPasswordMatch = await customer.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
        error: true,
      });
    }

    const cookiesOptionsForAccessToken = {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 1 * 60 * 60 * 1000, // 1 hr
    };

    const cookiesOptionsForRefreshToken = {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    const accessToken = generateAcessToken(customer._id);
    const refreshToken = await generateRefreshToken(customer._id);

    res.cookie("accessToken", accessToken, cookiesOptionsForAccessToken);
    res.cookie("refreshToken", refreshToken, cookiesOptionsForRefreshToken);

    return res.status(200).json({
      success: true,
      message: "Customer logged in successfully",
      data: {
        accessToken,
        refreshToken,
      },
      error: false,
      customer: {
        _id: customer._id,
        name: customer.name,
        lastLoginDate: customer.lastLoginDate,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// Logout Customer
export const logoutCustomer = async (req, res) => {
  try {
    const customer = req.user._id;
    if (!customer) {
      return res.status(400).json({
        success: false,
        message: "Customer not registered",
        error: true,
      });
    }

    if (customer.role === "ADMIN") {
      return res.status(400).json({
        message: "Access denied. Customers only",
        success: false,
        error: true,
      });
    }

    const cookiesOptionsForAccessToken = {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    };

    const cookiesOptionsForRefreshToken = {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    res.clearCookie("accessToken", cookiesOptionsForAccessToken);
    res.clearCookie("refreshToken", cookiesOptionsForRefreshToken);

    const removeRefreshToken = await customerModel.findByIdAndUpdate(customer, {
      refreshToken: "",
    });

    return res.status(200).json({
      success: true,
      message: "Customer logged out successfully",
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// Upload Customer Avatar
export const uploadCustomerAvatar = async (req, res) => {
  try {
    const customer = req.user._id;
    const image = req.file;

    if (!image) {
      return res.status(400).json({
        success: false,
        message: "Image file is required",
        error: true,
      });
    }

    const upload = await uploadImageCloudinary(image);

    const updateCustomer = await customerModel.updateOne(
      { _id: customer },
      { avatar: upload.secure_url }
    );
    return res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      data: {
        _id: customer,
        avatar: upload.secure_url,
      },
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// Update Customer Details
export const updateCustomerDetails = async (req, res) => {
  try {
    const customer = req.user._id;
    const { name, email, mobile, password } = req.body;

    const updateFields = {};
    if (name) updateFields.name = name;
    if (email) updateFields.email = email;
    if (mobile) updateFields.mobile = mobile;
    if (password) {
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters long",
          error: true,
        });
      }
      updateFields.password = password;
    }

    const updatedCustomer = await customerModel.findByIdAndUpdate(
      customer,
      updateFields,
      { new: true } // Return the updated document
    );

    return res.status(200).json({
      success: true,
      message: "Details updated successfully",
      data: updatedCustomer,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || error,
      error: true,
    });
  }
};

// Forgot Password OTP when Customers aren't logged in
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Provide email address",
        success: false,
        error: true,
      });
    }

    const customer = await customerModel.findOne({ email });
    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
        success: false,
        error: true,
      });
    }

    // Generate OTP and hash it
    const otp = generatePasswordOtp();
    const otpHash = hashOtp(otp, process.env.OTP_SECRET);

    // Save OTP hash to database
    const passwordOtp = new otpModel({
      customer: customer._id,
      otpHash: otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // OTP expires in 10 minutes
    });
    await passwordOtp.save();

    // Send OTP to customer's email
    await sendEmail({
      sendTo: email,
      subject: "Forgot Password From E-commerce",
      html: forgotPasswordTemplate({
        name: customer.name,
        otp: otp,
      }),
    });

    // Save OTP and expiry time to customer model for verification
    await customerModel.findByIdAndUpdate(customer._id, {
      forgotPasswordOtp: otpHash,
      forgotPasswordExpiry: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    });

    return res.status(200).json({
      message: "Check your email",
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

// Verify Otp and Reset password (Customers not logged in)
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    if (!email || !otp || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "Provide required fields",
        success: false,
        error: true,
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New password and confirm password must be the same",
        error: true,
        success: false,
      });
    }

    // Validating password strength
    if (newPassword.length && confirmPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
        error: true,
      });
    }

    // Hash the provided OTP
    const hashedOtp = hashOtp(otp, process.env.OTP_SECRET);

    // Find the OTP record in the database
    const otpRecord = await otpModel.findOne({
      otpHash: hashedOtp,
    });

    if (!otpRecord) {
      return res.status(400).json({
        message: "Invalid OTP",
        error: true,
        success: false,
      });
    }

    if (otpRecord.expiresAt < new Date()) {
      return res.status(400).json({
        message: "OTP expired",
        error: true,
        success: false,
      });
    }

    //Find the customer associated with the OTP
    const customer = await customerModel.findOne({ email });

    if (!customer) {
      return res.status(400).json({
        message: "Customer not found",
        error: true,
        success: false,
      });
    }

    //Update password
    const updatedPassword = await customerModel.findOneAndUpdate(customer._id, {
      password: newPassword,
    });

    await updatedPassword.save();

    await sendEmail({
      sendTo: email,
      subject: "Password Changed Successfully",
      html: passwordChangedTemplate({
        name: customer.name,
      }),
    });

    // Delete the OTP record after successful password reset so it can't be reused
    await otpModel.findByIdAndDelete({ _id: otpRecord._id });

    return res.status(200).json({
      message: "Password changed successfully",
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

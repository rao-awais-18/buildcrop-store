import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendEmail } from "../utils/sendEmail.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
};

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

export const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone } = req.body;
  if (!fullName || !email || !password) {
    throw new ApiError(400, "Full name, email, and password are required");
  }

  const normalizedEmail = email.toLowerCase().trim();
  let user = await User.findOne({ email: normalizedEmail });

  if (user && user.isVerified) {
    throw new ApiError(409, "An account with this verified email already exists");
  }

  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  if (user && !user.isVerified) {
    user.fullName = fullName;
    user.password = password;
    user.phone = phone || "";
    user.verificationOTP = otp;
    user.verificationOTPExpiry = otpExpiry;
    await user.save();
  } else {
    user = await User.create({
      fullName,
      email: normalizedEmail,
      password,
      phone,
      isVerified: false,
      verificationOTP: otp,
      verificationOTPExpiry: otpExpiry,
    });
  }

  await sendEmail({
    to: normalizedEmail,
    subject: "Verify Your Email Address — OTP Code",
    html: `<h2>Email Verification</h2><p>Your 6-digit verification code is: <strong>${otp}</strong></p><p>Valid for 10 minutes.</p>`,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { email: normalizedEmail, requiresVerification: true },
        "Verification OTP sent to your email"
      )
    );
});

export const verifyEmailOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) throw new ApiError(400, "Email and OTP are required");

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+verificationOTP +verificationOTPExpiry"
  );
  if (!user) throw new ApiError(404, "User not found");
  if (user.isVerified) throw new ApiError(400, "Email is already verified");

  if (user.verificationOTP !== otp || user.verificationOTPExpiry < new Date()) {
    throw new ApiError(400, "Invalid or expired OTP code");
  }

  user.isVerified = true;
  user.verificationOTP = undefined;
  user.verificationOTPExpiry = undefined;

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  const verifiedUser = await User.findById(user._id);

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(new ApiResponse(200, { user: verifiedUser, accessToken }, "Email verified & logged in!"));
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, "Email and password are required");

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user) throw new ApiError(401, "Invalid email or password");

  const isMatch = await user.isPasswordCorrect(password);
  if (!isMatch) throw new ApiError(401, "Invalid email or password");

  // Allow existing seeded admin accounts while enforcing verification on newly registered users
  if (user.isVerified === false && user.role === "customer") {
    throw new ApiError(403, "Please verify your email OTP before logging in");
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  const loggedInUser = await User.findById(user._id);

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(new ApiResponse(200, { user: loggedInUser, accessToken }, "Logged in successfully"));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, "Please enter your registered email");

  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) throw new ApiError(404, "No account found with this email address");

  const otp = generateOTP();
  user.resetPasswordOTP = otp;
  user.resetPasswordOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  await sendEmail({
    to: user.email,
    subject: "Password Reset OTP Code",
    html: `<h2>Reset Your Password</h2><p>Your 6-digit password reset code is: <strong>${otp}</strong></p><p>Expires in 10 minutes.</p>`,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, { email: user.email }, "Password reset OTP sent to your email"));
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword || newPassword.length < 6) {
    throw new ApiError(400, "Email, OTP, and a new password (min 6 chars) are required");
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+resetPasswordOTP +resetPasswordOTPExpiry +password"
  );
  if (!user) throw new ApiError(404, "User not found");

  if (user.resetPasswordOTP !== otp || user.resetPasswordOTPExpiry < new Date()) {
    throw new ApiError(400, "Invalid or expired reset OTP");
  }

  user.password = newPassword;
  user.resetPasswordOTP = undefined;
  user.resetPasswordOTPExpiry = undefined;
  user.isVerified = true;
  await user.save();

  return res.status(200).json(new ApiResponse(200, {}, "Password reset successful! You can now sign in."));
});

export const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "Logged out successfully"));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, req.user, "Current user fetched"));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, avatar, defaultAddress } = req.body;
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        ...(fullName && { fullName }),
        ...(phone !== undefined && { phone }),
        ...(avatar && { avatar }),
        ...(defaultAddress && { defaultAddress }),
      },
    },
    { new: true, runValidators: true }
  );
  return res.status(200).json(new ApiResponse(200, updatedUser, "Profile updated successfully"));
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    throw new ApiError(400, "Current password and new password (min 6 chars) are required");
  }
  const user = await User.findById(req.user._id).select("+password");
  const isMatch = await user.isPasswordCorrect(currentPassword);
  if (!isMatch) throw new ApiError(401, "Current password is incorrect");

  user.password = newPassword;
  await user.save();
  return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"));
});

export const getAllUsersAdmin = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password -refreshToken -verificationOTP -resetPasswordOTP").sort("-createdAt");
  return res.status(200).json(new ApiResponse(200, users, "All users fetched"));
});

export const updateUserRoleAdmin = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!["customer", "staff", "admin"].includes(role)) {
    throw new ApiError(400, "Invalid role specified");
  }
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, "You cannot change your own admin role");
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select("-password");
  if (!user) throw new ApiError(404, "User not found");
  return res.status(200).json(new ApiResponse(200, user, `User role updated to ${role}`));
});

export const toggleUserActiveAdmin = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, "You cannot suspend your own account");
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  return res.status(200).json(new ApiResponse(200, user, user.isActive ? "User activated" : "User suspended"));
});

export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "wishlist",
    populate: { path: "category", select: "name slug" },
  });
  return res.status(200).json(new ApiResponse(200, user?.wishlist || [], "Wishlist fetched"));
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, "User not found");

  const exists = user.wishlist.some((id) => id.toString() === productId);
  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  } else {
    user.wishlist.push(productId);
  }
  await user.save({ validateBeforeSave: false });

  const populated = await User.findById(req.user._id).populate({
    path: "wishlist",
    populate: { path: "category", select: "name slug" },
  });

  return res.status(200).json(
    new ApiResponse(200, populated.wishlist, exists ? "Removed from wishlist" : "Saved to wishlist")
  );
});

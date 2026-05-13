const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const mailSender = require("../utils/mailSender");
require("dotenv").config();

// ==================== FORGET PASSWORD ====================
const forgetPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists (security)
      return res.status(200).json({
        success: true,
        message: "If email exists in our system, check your inbox for reset link",
      });
    }

    // Generate reset token (32 random bytes)
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token for storage (we don't store plain tokens)
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Store hashed token and expiry (30 minutes)
    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
    await user.save();

    // Send email with reset link
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    const emailContent = `
      <h2>Password Reset Request</h2>
      <p>You requested a password reset. Click the link below to reset your password.</p>
      <p><strong>This link expires in 30 minutes.</strong></p>
      
      <a href="${resetUrl}" style="
        display: inline-block;
        padding: 12px 24px;
        background: #06b6d4;
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: bold;
        margin: 20px 0;
      ">
        Reset Password
      </a>
      
      <p>Or copy this link:</p>
      <p><code>${resetUrl}</code></p>
      
      <p style="color: #888; font-size: 12px; margin-top: 30px;">
        If you didn't request this reset, please ignore this email. 
        Your password will remain unchanged.
      </p>
    `;

    try {
      await mailSender(
        email,
        "Password Reset Request - ZYNOVA",
        emailContent
      );
    } catch (emailError) {
      console.error("Email sending error:", emailError);
    }

    return res.status(200).json({
      success: true,
      message: "Password reset link sent to your email",
    });
  } catch (error) {
    console.error("Forget Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error processing request",
    });
  }
};

// ==================== RESET PASSWORD ====================
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    // Validate inputs
    if (!token || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check passwords match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    // Validate password strength
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    // Hash the token to compare with stored hash
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find user with valid token that hasn't expired
    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset fields
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now login with your new password.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error resetting password",
    });
  }
};

module.exports = { forgetPassword, resetPassword };

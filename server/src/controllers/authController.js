const jwt = require("jsonwebtoken");
const env = require("../config/env");
const {
  findUserByEmail,
  findUserById,
  createUser,
  updateUserProfile,
  updateUserPassword,
  verifyPassword,
  formatSafeUser,
} = require("../utils/userStore");
const {
  validatePasswordStrength,
  validateRegisterInput,
  validateLoginInput,
  validateProfileUpdateInput,
} = require("../utils/validators");

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

async function register(req, res, next) {
  try {
    const { name = "", email = "", password = "", role = "student" } = req.body || {};
    const errors = validateRegisterInput({ name, email, password, role });

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please fix the highlighted fields.",
        errors,
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        message: "An account with this email already exists.",
        errors: { email: "An account with this email already exists." },
      });
    }

    const user = await createUser({ name, email, password, role });
    const token = signToken(user);

    return res.status(201).json({
      message: "Account created successfully.",
      token,
      user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists.",
        errors: { email: "An account with this email already exists." },
      });
    }
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email = "", password = "" } = req.body || {};
    const errors = validateLoginInput({ email, password });

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please enter a valid email and password.",
        errors,
      });
    }

    const userRecord = await findUserByEmail(email, { includePassword: true });
    const passwordValid = await verifyPassword(userRecord, password);

    if (!userRecord || !passwordValid) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const user = formatSafeUser(userRecord);
    const token = signToken(user);

    return res.json({
      message: "Signed in successfully.",
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
}

function getProfile(req, res) {
  return res.json({ user: req.user });
}

async function editProfile(req, res, next) {
  try {
    const { errors, updates } = validateProfileUpdateInput(req.body || {});
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please check your profile fields.",
        errors,
      });
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No profile changes were provided.",
      });
    }

    if (updates.email && updates.email !== req.user.email) {
      const existing = await findUserByEmail(updates.email);
      const existingId = existing ? formatSafeUser(existing).id : null;
      if (existingId && existingId !== req.user.id) {
        return res.status(409).json({
          message: "Another account is already using this email.",
          errors: { email: "Another account is already using this email." },
        });
      }
    }

    const updatedUser = await updateUserProfile(req.user.id, updates);
    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Another account is already using this email.",
        errors: { email: "Another account is already using this email." },
      });
    }
    next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword = "", newPassword = "" } = req.body || {};
    const errors = {};

    if (!currentPassword) {
      errors.currentPassword = "Enter your current password.";
    }

    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      errors.newPassword = strengthError;
    } else if (newPassword === currentPassword) {
      errors.newPassword = "New password must be different from your current password.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please fix the password fields.",
        errors,
      });
    }

    const userRecord = await findUserById(req.user.id, { includePassword: true });
    const matches = await verifyPassword(userRecord, currentPassword);
    if (!matches) {
      return res.status(401).json({
        message: "Current password is incorrect.",
        errors: { currentPassword: "Current password is incorrect." },
      });
    }

    await updateUserPassword(req.user.id, newPassword);
    return res.json({ message: "Password updated successfully." });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getProfile,
  editProfile,
  changePassword,
};

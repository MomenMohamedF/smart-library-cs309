const express = require("express");
const {
  register,
  login,
  getProfile,
  editProfile,
  changePassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getProfile);
router.put("/profile", protect, editProfile);
router.put("/password", protect, changePassword);

module.exports = router;

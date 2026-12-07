const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadCover } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post(
  "/cover",
  protect,
  authorize("librarian"),
  uploadCover.single("cover"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "Please select an image file to upload." });
    }
    return res.status(201).json({
      message: "Cover image uploaded.",
      imageUrl: `/uploads/covers/${req.file.filename}`,
    });
  }
);

module.exports = router;

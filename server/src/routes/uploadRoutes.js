const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadCover, isServerless } = require("../middleware/uploadMiddleware");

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

    const imageUrl =
      isServerless && req.file.buffer
        ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
        : `/uploads/covers/${req.file.filename}`;

    return res.status(201).json({
      message: "Cover image uploaded.",
      imageUrl,
    });
  }
);

module.exports = router;

const express = require("express");
const {
  listBooks,
  getLibraryStats,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");
const {
  listBookReviews,
  createBookReview,
} = require("../controllers/reviewController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/stats", getLibraryStats);
router.get("/", listBooks);
router.get("/:id", getBookById);

router.post("/", protect, authorize("librarian"), createBook);
router.put("/:id", protect, authorize("librarian"), updateBook);
router.delete("/:id", protect, authorize("librarian"), deleteBook);

router.get("/:bookId/reviews", listBookReviews);
router.post("/:bookId/reviews", protect, createBookReview);

module.exports = router;

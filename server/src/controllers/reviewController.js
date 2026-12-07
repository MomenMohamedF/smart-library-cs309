const mongoose = require("mongoose");
const Book = require("../models/Book");
const Review = require("../models/Review");
const { validateReviewInput } = require("../utils/validators");

function formatReview(doc) {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    ...obj,
    id: obj._id.toString(),
    bookId: obj.book.toString(),
    userId: obj.user.toString(),
  };
}

async function recalculateBookRating(bookId) {
  const stats = await Review.aggregate([
    { $match: { book: new mongoose.Types.ObjectId(bookId) } },
    {
      $group: {
        _id: "$book",
        avg: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats[0] ? Math.round(stats[0].avg * 10) / 10 : 0;
  const reviewCount = stats[0] ? stats[0].count : 0;

  await Book.findByIdAndUpdate(bookId, {
    $set: { averageRating, reviewCount },
  });

  return { averageRating, reviewCount };
}

async function listBookReviews(req, res, next) {
  try {
    const { bookId } = req.params;
    if (!mongoose.isValidObjectId(bookId)) {
      return res.status(404).json({ message: "Book not found." });
    }

    const reviews = await Review.find({ book: bookId })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ reviews: reviews.map(formatReview) });
  } catch (error) {
    next(error);
  }
}

async function createBookReview(req, res, next) {
  try {
    const { bookId } = req.params;
    if (!mongoose.isValidObjectId(bookId)) {
      return res.status(404).json({ message: "Book not found." });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    const { errors, rating, comment } = validateReviewInput(req.body || {});
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please provide a valid rating and comment.",
        errors,
      });
    }

    const review = await Review.create({
      book: book._id,
      user: req.user.id,
      reviewerName: req.user.name,
      reviewerRole: req.user.role,
      rating,
      comment,
    });

    const summary = await recalculateBookRating(book._id);

    return res.status(201).json({
      message: "Review submitted.",
      review: formatReview(review),
      ...summary,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteReview(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Review not found." });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ message: "Review not found." });
    }

    const isOwner = review.user.toString() === req.user.id;
    const isLibrarian = req.user.role === "librarian";
    if (!isOwner && !isLibrarian) {
      return res.status(403).json({
        message: "You can only delete your own reviews.",
      });
    }

    const bookId = review.book;
    await review.deleteOne();
    const summary = await recalculateBookRating(bookId);

    return res.json({
      message: "Review deleted.",
      ...summary,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listBookReviews,
  createBookReview,
  deleteReview,
};

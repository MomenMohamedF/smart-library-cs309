const mongoose = require("mongoose");
const Book = require("../models/Book");
const Review = require("../models/Review");
const Reservation = require("../models/Reservation");
const { validateBookInput } = require("../utils/validators");

function formatBook(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    ...obj,
    id: obj._id.toString(),
  };
}

async function listBooks(req, res, next) {
  try {
    const { q = "", category = "", resourceType = "", availableOnly = "" } = req.query;
    const filter = {};

    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { title: regex },
        { author: regex },
        { isbn: regex },
        { category: regex },
        { description: regex },
      ];
    }

    if (category && category !== "all") {
      filter.category = category;
    }

    if (resourceType && resourceType !== "all") {
      filter.resourceType = resourceType;
    }

    if (availableOnly === "true") {
      filter.$and = [
        ...(filter.$and || []),
        {
          $or: [
            { availableCopies: { $gt: 0 } },
            { resourceType: "digital" },
          ],
        },
      ];
    }

    const books = await Book.find(filter).sort({ createdAt: -1 }).lean();
    const categories = await Book.distinct("category");

    return res.json({
      books: books.map(formatBook),
      categories: categories.sort(),
    });
  } catch (error) {
    next(error);
  }
}

async function getLibraryStats(req, res, next) {
  try {
    const [totalBooks, books, totalReviews, activeLoans] = await Promise.all([
      Book.countDocuments(),
      Book.find({}, "availableCopies totalCopies resourceType").lean(),
      Review.countDocuments(),
      Reservation.countDocuments({ status: { $in: ["reserved", "checked_out"] } }),
    ]);

    const availableCopies = books.reduce((sum, b) => sum + (b.availableCopies || 0), 0);
    const digitalTitles = books.filter(
      (b) => b.resourceType === "digital" || b.resourceType === "both"
    ).length;

    return res.json({
      stats: {
        totalBooks,
        availableCopies,
        digitalTitles,
        totalReviews,
        activeLoans,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getBookById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Book not found." });
    }

    const book = await Book.findById(id).lean();
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    return res.json({ book: formatBook(book) });
  } catch (error) {
    next(error);
  }
}

async function createBook(req, res, next) {
  try {
    const { errors, data } = validateBookInput(req.body || {});
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please fix the highlighted book fields.",
        errors,
      });
    }

    const book = await Book.create({
      ...data,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      message: "Book added to the catalog.",
      book: formatBook(book),
    });
  } catch (error) {
    next(error);
  }
}

async function updateBook(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Book not found." });
    }

    const existing = await Book.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Book not found." });
    }

    const { errors, data } = validateBookInput(req.body || {}, { isUpdate: true });
    const nextTotal = data.totalCopies ?? existing.totalCopies;
    const nextAvail = data.availableCopies ?? existing.availableCopies;
    if (nextAvail > nextTotal) {
      errors.availableCopies = "Available copies cannot exceed total copies.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Please fix the highlighted book fields.",
        errors,
      });
    }

    Object.assign(existing, data);
    await existing.save();

    return res.json({
      message: "Book updated successfully.",
      book: formatBook(existing),
    });
  } catch (error) {
    next(error);
  }
}

async function deleteBook(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Book not found." });
    }

    const activeReservation = await Reservation.findOne({
      "items.book": id,
      status: { $in: ["reserved", "checked_out"] },
    });
    if (activeReservation) {
      return res.status(409).json({
        message:
          "This book has active reservations or checked-out copies. Process returns or cancel reservations before deleting.",
      });
    }

    const deleted = await Book.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Book not found." });
    }

    await Review.deleteMany({ book: id });

    return res.json({ message: "Book removed from catalog." });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listBooks,
  getLibraryStats,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
};

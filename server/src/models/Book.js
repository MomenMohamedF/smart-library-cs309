const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Book title is required."],
      trim: true,
      minlength: [2, "Title must be at least 2 characters."],
    },
    author: {
      type: String,
      required: [true, "Author name is required."],
      trim: true,
      minlength: [2, "Author must be at least 2 characters."],
    },
    isbn: {
      type: String,
      trim: true,
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      maxlength: [2000, "Description must be 2000 characters or fewer."],
    },
    publisher: {
      type: String,
      trim: true,
      default: "",
    },
    publishedYear: {
      type: Number,
      min: [1450, "Published year is too early."],
      max: [2100, "Published year is invalid."],
    },
    shelfLocation: {
      type: String,
      trim: true,
      default: "",
    },
    resourceType: {
      type: String,
      enum: ["physical", "digital", "both"],
      default: "physical",
    },
    totalCopies: {
      type: Number,
      min: [0, "Total copies cannot be negative."],
      default: 1,
    },
    availableCopies: {
      type: Number,
      min: [0, "Available copies cannot be negative."],
      default: 1,
    },
    digitalUrl: {
      type: String,
      trim: true,
      default: "",
    },
    digitalExcerpt: {
      type: String,
      trim: true,
      maxlength: [4000, "Digital excerpt must be 4000 characters or fewer."],
      default: "",
    },
    coverImage: {
      type: String,
      trim: true,
      default: "",
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Book", bookSchema);

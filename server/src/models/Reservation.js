const mongoose = require("mongoose");

const reservationItemSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      trim: true,
      default: "",
    },
    coverImage: {
      type: String,
      trim: true,
      default: "",
    },
    quantity: {
      type: Number,
      min: 1,
      default: 1,
    },
  },
  { _id: false }
);

const reservationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    requesterName: {
      type: String,
      required: true,
      trim: true,
    },
    requesterEmail: {
      type: String,
      required: true,
      trim: true,
    },
    requesterRole: {
      type: String,
      default: "student",
    },
    items: {
      type: [reservationItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one book is required in a reservation.",
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, "Notes must be 300 characters or fewer."],
      default: "",
    },
    status: {
      type: String,
      enum: ["reserved", "checked_out", "returned", "cancelled"],
      default: "reserved",
    },
    reservedAt: {
      type: Date,
      default: Date.now,
    },
    checkedOutAt: {
      type: Date,
    },
    dueDate: {
      type: Date,
    },
    returnedAt: {
      type: Date,
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reservation", reservationSchema);

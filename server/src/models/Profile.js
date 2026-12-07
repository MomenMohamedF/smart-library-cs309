const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      default: "",
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      lowercase: true,
      trim: true,
      default: "",
    },
    role: {
      type: String,
      enum: ["student", "librarian", "doctor", "instructor"],
      default: "student",
    },
    universityId: {
      type: String,
      trim: true,
      default: "",
    },
    department: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [300, "Bio must be 300 characters or fewer."],
      default: "",
    },
    favoriteGenres: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Profile", profileSchema);

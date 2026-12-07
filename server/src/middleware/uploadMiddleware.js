const fs = require("fs");
const path = require("path");
const multer = require("multer");

const isServerless = Boolean(process.env.VERCEL);
const COVERS_DIR = path.resolve(__dirname, "../../uploads/covers");

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

let storage;
if (isServerless) {
  storage = multer.memoryStorage();
} else {
  fs.mkdirSync(COVERS_DIR, { recursive: true });
  storage = multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, COVERS_DIR);
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname || "").toLowerCase() || ".png";
      const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)
        ? ext
        : ".png";
      const uniqueName = `cover-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`;
      cb(null, uniqueName);
    },
  });
}

const uploadCover = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error("Only JPG, PNG, WEBP, or GIF images are allowed.");
      err.statusCode = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

module.exports = {
  uploadCover,
  COVERS_DIR,
  isServerless,
};

const jwt = require("jsonwebtoken");
const env = require("../config/env");
const { findUserById, formatSafeUser } = require("../utils/userStore");

/**
 * Verifies the Bearer JWT and attaches the authenticated user to req.user.
 */
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: "Authentication token missing." });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const userRecord = await findUserById(decoded.id);
    if (!userRecord) {
      return res.status(401).json({ message: "User account no longer exists." });
    }

    req.user = formatSafeUser(userRecord);
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired session. Please sign in again." });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission for this action." });
    }
    next();
  };
}

module.exports = {
  protect,
  authorize,
};

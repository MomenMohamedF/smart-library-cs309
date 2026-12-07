const express = require("express");
const {
  createReservation,
  listReservations,
  checkoutReservation,
  returnReservation,
  cancelReservation,
} = require("../controllers/reservationController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", listReservations);
router.post("/", createReservation);
router.patch("/:id/checkout", authorize("librarian"), checkoutReservation);
router.patch("/:id/return", authorize("librarian"), returnReservation);
router.patch("/:id/cancel", cancelReservation);

module.exports = router;

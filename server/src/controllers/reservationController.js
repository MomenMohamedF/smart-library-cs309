const mongoose = require("mongoose");
const Book = require("../models/Book");
const Reservation = require("../models/Reservation");

function formatReservation(doc) {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    ...obj,
    id: obj._id.toString(),
    userId: obj.user.toString(),
    items: (obj.items || []).map((item) => ({
      ...item,
      bookId: item.book.toString(),
    })),
  };
}

async function createReservation(req, res, next) {
  try {
    const { items = [], notes = "" } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your reservation basket is empty.",
      });
    }

    const normalizedItems = [];
    for (const entry of items) {
      const bookId = entry?.bookId || entry?.book;
      const quantity = Math.max(1, Number(entry?.quantity) || 1);

      if (!mongoose.isValidObjectId(bookId)) {
        return res.status(400).json({ message: "Invalid book selection in basket." });
      }

      const book = await Book.findById(bookId);
      if (!book) {
        return res.status(404).json({ message: "One of the selected books no longer exists." });
      }

      if (book.resourceType === "digital") {
        return res.status(400).json({
          message: `"${book.title}" is a digital-only resource and can be read online without reserving a physical copy.`,
        });
      }

      if (book.availableCopies < quantity) {
        return res.status(409).json({
          message: `Only ${book.availableCopies} cop${book.availableCopies === 1 ? "y" : "ies"} available for "${book.title}".`,
        });
      }

      normalizedItems.push({
        book: book._id,
        title: book.title,
        author: book.author,
        coverImage: book.coverImage || "",
        quantity,
      });
    }

    const reservation = await Reservation.create({
      user: req.user.id,
      requesterName: req.user.name,
      requesterEmail: req.user.email,
      requesterRole: req.user.role,
      items: normalizedItems,
      notes: typeof notes === "string" ? notes.trim().slice(0, 300) : "",
      status: "reserved",
    });

    return res.status(201).json({
      message: "Reservation submitted. Visit the library desk for check-out.",
      reservation: formatReservation(reservation),
    });
  } catch (error) {
    next(error);
  }
}

async function listReservations(req, res, next) {
  try {
    const scope = req.query.scope === "all" && req.user.role === "librarian" ? "all" : "mine";
    const filter = scope === "all" ? {} : { user: req.user.id };

    const reservations = await Reservation.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      reservations: reservations.map(formatReservation),
    });
  } catch (error) {
    next(error);
  }
}

async function checkoutReservation(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Reservation not found." });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found." });
    }

    if (reservation.status !== "reserved") {
      return res.status(400).json({
        message: `Cannot check out a reservation with status "${reservation.status}".`,
      });
    }

    // Verify stock before decrementing
    const booksToUpdate = [];
    for (const item of reservation.items) {
      const book = await Book.findById(item.book);
      if (!book) {
        return res.status(404).json({
          message: `Book "${item.title}" was not found in catalog.`,
        });
      }
      if (book.availableCopies < item.quantity) {
        return res.status(409).json({
          message: `Not enough available copies for "${book.title}".`,
        });
      }
      booksToUpdate.push({ book, quantity: item.quantity });
    }

    for (const { book, quantity } of booksToUpdate) {
      book.availableCopies -= quantity;
      await book.save();
    }

    const now = new Date();
    const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    reservation.status = "checked_out";
    reservation.checkedOutAt = now;
    reservation.dueDate = dueDate;
    reservation.processedBy = req.user.id;
    await reservation.save();

    return res.json({
      message: "Books checked out and copy availability updated.",
      reservation: formatReservation(reservation),
    });
  } catch (error) {
    next(error);
  }
}

async function returnReservation(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Reservation not found." });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found." });
    }

    if (reservation.status !== "checked_out") {
      return res.status(400).json({
        message: "Only checked-out loans can be marked as returned.",
      });
    }

    for (const item of reservation.items) {
      const book = await Book.findById(item.book);
      if (book) {
        book.availableCopies = Math.min(
          book.totalCopies,
          book.availableCopies + item.quantity
        );
        await book.save();
      }
    }

    reservation.status = "returned";
    reservation.returnedAt = new Date();
    reservation.processedBy = req.user.id;
    await reservation.save();

    return res.json({
      message: "Return recorded and stock restored.",
      reservation: formatReservation(reservation),
    });
  } catch (error) {
    next(error);
  }
}

async function cancelReservation(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Reservation not found." });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found." });
    }

    const isOwner = reservation.user.toString() === req.user.id;
    const isLibrarian = req.user.role === "librarian";
    if (!isOwner && !isLibrarian) {
      return res.status(403).json({ message: "Permission denied." });
    }

    if (reservation.status !== "reserved") {
      return res.status(400).json({
        message: "Only pending reservations can be cancelled.",
      });
    }

    reservation.status = "cancelled";
    await reservation.save();

    return res.json({
      message: "Reservation cancelled.",
      reservation: formatReservation(reservation),
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createReservation,
  listReservations,
  checkoutReservation,
  returnReservation,
  cancelReservation,
};

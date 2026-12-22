/** @format */

const Borrow = require("../models/Borrow");
const Book = require("../models/Book");

const LOAN_OPTIONS = [7, 14, 21, 30];
const LATE_FINE_PER_DAY = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

// POST /api/borrows/:bookId   body: { "quantity": 2 }  (logged-in users)
exports.borrowBook = async (req, res) => {
  try {
    const quantity =
      req.body.quantity === undefined ? 1 : Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res
        .status(400)
        .json({ message: "Quantity must be a whole number, 1 or more" });
    }

    const book = await Book.findById(req.params.bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    if (book.availableCopies < quantity) {
      return res.status(400).json({
        message: `Only ${book.availableCopies} copies available right now`,
      });
    }

    const alreadyBorrowed = await Borrow.findOne({
      user: req.user._id,
      book: book._id,
      status: "borrowed",
    });
    if (alreadyBorrowed) {
      return res
        .status(400)
        .json({ message: "You already borrowed this book" });
    }

    const active = await Borrow.find({
      user: req.user._id,
      status: "borrowed",
    });
    const activeCount = active.reduce((sum, b) => sum + (b.quantity || 1), 0);
    const limit = req.user.borrowLimit || 3;

    if (activeCount + quantity > limit) {
      return res.status(400).json({
        message: `Your borrow limit is ${limit}. You have ${activeCount} borrowed, so you can borrow ${Math.max(limit - activeCount, 0)} more`,
      });
    }

    const loanDays = req.body.days === undefined ? 14 : Number(req.body.days);
    if (!LOAN_OPTIONS.includes(loanDays)) {
      return res.status(400).json({ message: "Choose 7, 14, 21 or 30 days" });
    }

    const dueDate = new Date(Date.now() + loanDays * DAY_MS);
    const ratePerDay = book.ratePerDay ?? 2;

    const borrow = await Borrow.create({
      user: req.user._id,
      book: book._id,
      quantity,
      dueDate,
      loanDays,
      ratePerDay,
      lateFinePerDay: LATE_FINE_PER_DAY,
      rentalCharge: ratePerDay * loanDays * quantity,
    });

    book.availableCopies -= quantity;
    await book.save();

    res.status(201).json(borrow);
  } catch (error) {
    res.status(400).json({ message: "Invalid book id" });
  }
};

// PUT /api/borrows/:id/return  (logged-in users)
exports.returnBook = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    if (borrow.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "This is not your borrowed book" });
    }

    if (borrow.status === "returned") {
      return res.status(400).json({ message: "Book already returned" });
    }

    borrow.status = "returned";
    borrow.returnDate = new Date();
    const daysLate = Math.max(
      0,
      Math.ceil((borrow.returnDate - borrow.dueDate) / DAY_MS),
    );
    borrow.lateFine =
      daysLate *
      (borrow.lateFinePerDay ?? LATE_FINE_PER_DAY) *
      (borrow.quantity || 1);
    await borrow.save();

    await Book.findByIdAndUpdate(borrow.book, {
      $inc: { availableCopies: borrow.quantity || 1 },
    });

    res.json(borrow);
  } catch (error) {
    res.status(400).json({ message: "Invalid borrow id" });
  }
};

// GET /api/borrows/my  (logged-in users)
exports.getMyBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find({ user: req.user._id })
      .populate("book", "title author category coverImage")
      .sort({ createdAt: -1 });

    res.json(borrows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/borrows  (admin only)
exports.getAllBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find()
      .populate("user", "name email")
      .populate("book", "title author")
      .sort({ createdAt: -1 });

    res.json(borrows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// PUT /api/borrows/:id/pay  (admin only)
exports.markPaid = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    if (borrow.status !== "returned") {
      return res
        .status(400)
        .json({ message: "Return the book before marking it paid" });
    }
    if (borrow.paid) {
      return res.status(400).json({ message: "Already marked as paid" });
    }

    borrow.paid = true;
    borrow.paidAt = new Date();
    await borrow.save();

    res.json(borrow);
  } catch (error) {
    res.status(400).json({ message: "Invalid borrow id" });
  }
};

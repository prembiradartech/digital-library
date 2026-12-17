/** @format */

const Borrow = require("../models/Borrow");
const Book = require("../models/Book");

const LOAN_DAYS = 14;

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

    const dueDate = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);

    const borrow = await Borrow.create({
      user: req.user._id,
      book: book._id,
      quantity,
      dueDate,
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

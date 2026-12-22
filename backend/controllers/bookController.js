/** @format */

const Book = require("../models/Book");

// POST /api/books  (admin only)
exports.createBook = async (req, res) => {
  try {
    const { title, author, category, totalCopies } = req.body;

    if (!title || !author || !category) {
      return res
        .status(400)
        .json({ message: "Title, author and category are required" });
    }

    const copies =
      totalCopies === undefined || totalCopies === "" ? 3 : Number(totalCopies);

    if (!Number.isInteger(copies) || copies < 1) {
      return res
        .status(400)
        .json({ message: "Total copies must be a whole number, 1 or more" });
    }

    const book = await Book.create({
      ...req.body,
      totalCopies: copies,
      availableCopies: copies,
    });

    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/books?search=harry&category=Fiction  (anyone)
exports.getBooks = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// GET /api/books/:id  (anyone)
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  } catch (error) {
    res.status(400).json({ message: "Invalid book id" });
  }
};

// PUT /api/books/:id  (admin only)
exports.updateBook = async (req, res) => {
  try {
    const { totalCopies, availableCopies } = req.body;

    if (
      totalCopies !== undefined &&
      (!Number.isInteger(Number(totalCopies)) || Number(totalCopies) < 1)
    ) {
      return res
        .status(400)
        .json({ message: "Total copies must be a whole number, 1 or more" });
    }

    if (
      availableCopies !== undefined &&
      (!Number.isInteger(Number(availableCopies)) ||
        Number(availableCopies) < 0)
    ) {
      return res
        .status(400)
        .json({ message: "Available copies cannot be negative" });
    }
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/books/:id  (admin only)
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json({ message: "Book deleted" });
  } catch (error) {
    res.status(400).json({ message: "Invalid book id" });
  }
};

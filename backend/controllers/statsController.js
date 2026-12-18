/** @format */

const Book = require("../models/Book");
const User = require("../models/User");
const Borrow = require("../models/Borrow");
const Review = require("../models/Review");

// GET /api/stats  (admin only)
const getStats = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const totalReaders = await User.countDocuments({ role: { $ne: "admin" } });
    const totalReviews = await Review.countDocuments();

    const currentlyBorrowed = await Borrow.countDocuments({
      status: "borrowed",
    });

    const overdue = await Borrow.countDocuments({
      status: "borrowed",
      dueDate: { $lt: new Date() },
    });

    // top 3 most borrowed books
    const topBooks = await Borrow.aggregate([
      { $group: { _id: "$book", times: { $sum: "$quantity" } } },
      { $sort: { times: -1 } },
      { $limit: 3 },
      {
        $lookup: {
          from: "books",
          localField: "_id",
          foreignField: "_id",
          as: "book",
        },
      },
      { $unwind: "$book" },
      { $project: { _id: 0, title: "$book.title", times: 1 } },
    ]);

    res.json({
      totalBooks,
      totalReaders,
      totalReviews,
      currentlyBorrowed,
      overdue,
      topBooks,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStats };

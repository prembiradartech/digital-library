/** @format */

const Review = require("../models/Review");

// POST /api/reviews/:bookId  -> add or update my review
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be between 1 and 5" });
    }

    const review = await Review.findOneAndUpdate(
      { book: req.params.bookId, user: req.user._id },
      {
        rating,
        comment: comment || "",
        userName: req.user.name,
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reviews/:bookId  -> all reviews of a book + average
const getBookReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ book: req.params.bookId }).sort({
      createdAt: -1,
    });

    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    const average = reviews.length ? total / reviews.length : 0;

    res.json({
      reviews,
      average: Number(average.toFixed(1)),
      count: reviews.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reviews/top/rated  -> top rated books
const getTopRated = async (req, res) => {
  try {
    const top = await Review.aggregate([
      {
        $group: {
          _id: "$book",
          average: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
      { $sort: { average: -1, count: -1 } },
      { $limit: 4 },
      {
        $lookup: {
          from: "books",
          localField: "_id",
          foreignField: "_id",
          as: "book",
        },
      },
      { $unwind: "$book" },
      {
        $project: {
          _id: 0,
          book: 1,
          average: { $round: ["$average", 1] },
          count: 1,
        },
      },
    ]);

    res.json(top);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { addReview, getBookReviews, getTopRated };

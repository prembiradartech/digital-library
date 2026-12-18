/** @format */

const express = require("express");
const {
  addReview,
  getBookReviews,
} = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:bookId", getBookReviews);
router.post("/:bookId", protect, addReview);

module.exports = router;

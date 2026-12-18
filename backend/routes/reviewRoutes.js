/** @format */

const express = require("express");
const {
  addReview,
  getBookReviews,
  getTopRated,
} = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/top/rated", getTopRated);
router.get("/:bookId", getBookReviews);
router.post("/:bookId", protect, addReview);

module.exports = router;

/** @format */

const express = require("express");
const {
  borrowBook,
  returnBook,
  getMyBorrows,
  getAllBorrows,
  markPaid,
} = require("../controllers/borrowController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, adminOnly, getAllBorrows);
router.get("/my", protect, getMyBorrows);
router.post("/:bookId", protect, borrowBook);
router.put("/:id/return", protect, returnBook);
router.put("/:id/pay", protect, adminOnly, markPaid);

module.exports = router;

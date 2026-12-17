/** @format */

const express = require("express");
const {
  register,
  login,
  getMe,
  setBorrowLimit,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.put("/borrow-limit", protect, setBorrowLimit);

module.exports = router;

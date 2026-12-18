/** @format */

const express = require("express");
const { getStats } = require("../controllers/statsController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, adminOnly, getStats);

module.exports = router;

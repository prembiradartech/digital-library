/** @format */

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Create a login token that lasts 7 days
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({ name, email, password });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// GET /api/auth/me  (logged-in users only)
exports.getMe = async (req, res) => {
  res.json(req.user);
};
// PUT /api/auth/borrow-limit  (logged-in users)
exports.setBorrowLimit = async (req, res) => {
  try {
    const limit = Number(req.body.borrowLimit);

    if (!Number.isInteger(limit) || limit < 1) {
      return res
        .status(400)
        .json({ message: "Borrow limit must be a whole number, 1 or more" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { borrowLimit: limit },
      { returnDocument: "after" },
    ).select("-password");

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/** @format */

const User = require("../models/User");

// GET /api/wishlist  (logged in)
exports.getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("wishlist");
    res.json(user.wishlist.filter(Boolean));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/wishlist/:bookId  (logged in)
exports.addToWishlist = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { wishlist: req.params.bookId },
    });
    res.json({ message: "Added to wishlist" });
  } catch (error) {
    res.status(400).json({ message: "Invalid book id" });
  }
};

// DELETE /api/wishlist/:bookId  (logged in)
exports.removeFromWishlist = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { wishlist: req.params.bookId },
    });
    res.json({ message: "Removed from wishlist" });
  } catch (error) {
    res.status(400).json({ message: "Invalid book id" });
  }
};

/** @format */

const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    pdfUrl: { type: String, default: "" },
    publishedYear: { type: Number },
    coverUrl: { type: String, default: "" },
    readUrl: { type: String, default: "" },
    totalCopies: { type: Number, default: 3, min: 1 },
    availableCopies: { type: Number, default: 3, min: 0 },
    ratePerDay: { type: Number, default: 2, min: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Book", bookSchema);

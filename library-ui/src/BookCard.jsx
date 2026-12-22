/** @format */

import { useState } from "react";
import api from "./api";

const covers = {
  Biography: "linear-gradient(135deg, #f97316, #7c2d12)",
  Fiction: "linear-gradient(135deg, #ec4899, #581c87)",
  Programming: "linear-gradient(135deg, #06b6d4, #1e3a8a)",
  History: "linear-gradient(135deg, #eab308, #713f12)",
  "Self Help": "linear-gradient(135deg, #22c55e, #064e3b)",
};

export default function BookCard({
  book,
  user,
  onLogin,
  onBorrowed,
  saved,
  onToggleWishlist,
}) {
  const [quantity, setQuantity] = useState(1);
  const [days, setDays] = useState(14);
  const [message, setMessage] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(0);

  const loadReviews = async () => {
    try {
      const res = await api.get(`/reviews/${book._id}`);
      setReviews(res.data.reviews);
      setAverage(res.data.average);
    } catch (err) {
      console.log(err);
    }
  };
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");
  const [ratingOpen, setRatingOpen] = useState(false);
  const [hoverOpt, setHoverOpt] = useState(null);
  const ratingOptions = [
    { value: 5, label: "5 - Excellent" },
    { value: 4, label: "4 - Good" },
    { value: 3, label: "3 - Average" },
    { value: 2, label: "2 - Poor" },
    { value: 1, label: "1 - Bad" },
  ];

  const submitReview = async () => {
    if (!user) return onLogin();
    try {
      await api.post(`/reviews/${book._id}`, {
        rating: Number(rating),
        comment,
      });
      setReviewMsg("✅ Review saved");
      setComment("");
      loadReviews();
    } catch (err) {
      setReviewMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  const borrow = async () => {
    if (!user) return onLogin();
    try {
      await api.post(`/borrows/${book._id}`, {
        quantity: Number(quantity),
        days,
      });
      setMessage(`✅ Borrowed for ${days} days`);
      onBorrowed();
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const coverStyle = {
    height: 220,
    width: "100%",
    borderRadius: "6px 14px 14px 6px",
    marginBottom: 16,
    boxShadow: "0 12px 24px rgba(0,0,0,0.4)",
  };

  return (
    <div className="card book-card">
      {book.coverUrl && !imageFailed ?
        <img
          src={book.coverUrl}
          alt={book.title}
          onError={() => setImageFailed(true)}
          style={{ ...coverStyle, objectFit: "contain" }}
        />
      : <div
          style={{
            ...coverStyle,
            borderLeft: "8px solid rgba(0,0,0,0.35)",
            background:
              covers[book.category] ||
              "linear-gradient(135deg, #8b5cf6, #312e81)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 18,
          }}>
          <h2 style={{ fontSize: "1.35rem" }}>{book.title}</h2>
          <small>{book.author}</small>
        </div>
      }

      {user?.role !== "admin" && onToggleWishlist && (
        <button
          className="btn"
          style={{ margin: "0 0 12px 0" }}
          onClick={() => (user ? onToggleWishlist(book._id) : onLogin())}>
          {saved ? "❤️ Saved" : "🤍 Add to Wishlist"}
        </button>
      )}
      <h3>{book.title}</h3>
      <p>{book.author}</p>
      <p>{book.category}</p>
      <p>
        Available: {book.availableCopies} / {book.totalCopies}
      </p>

      <button
        className="btn"
        style={{ margin: "12px 0" }}
        onClick={() => {
          if (!showDetails) loadReviews();
          setShowDetails(!showDetails);
        }}>
        {showDetails ? "Hide Details" : "View Details"}
      </button>
      {book.readUrl && (
        <a
          className="btn"
          href={book.readUrl}
          target="_blank"
          rel="noreferrer"
          style={{ display: "inline-block", margin: "0 0 12px 0" }}>
          📖 Read Online
        </a>
      )}
      {showDetails && (
        <div>
          <p>{book.description || "No description yet."}</p>
          <p style={{ margin: "10px 0" }}>
            ⭐ {average} ({reviews.length} reviews)
          </p>
          {reviews.map((r) => (
            <p key={r._id} style={{ fontSize: "0.9rem", marginBottom: 6 }}>
              <b>{r.userName}</b>: {"⭐".repeat(r.rating)} {r.comment}
            </p>
          ))}
          {user?.role !== "admin" && (
            <div style={{ marginTop: 10 }}>
              <div style={{ position: "relative", margin: "6px 0" }}>
                <div
                  onClick={() => setRatingOpen(!ratingOpen)}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 18px",
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.15)",
                    background: "#1a1530",
                    color: "white",
                    cursor: "pointer",
                  }}>
                  <span>
                    {
                      ratingOptions.find((o) => o.value === Number(rating))
                        .label
                    }
                  </span>
                  <span style={{ fontSize: "0.7rem" }}>
                    {ratingOpen ? "▲" : "▼"}
                  </span>
                </div>

                {ratingOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "calc(100% + 6px)",
                      left: 0,
                      right: 0,
                      background: "#1a1530",
                      border: "1px solid rgba(255,255,255,0.15)",
                      borderRadius: 16,
                      overflow: "hidden",
                      zIndex: 20,
                      boxShadow: "0 12px 24px rgba(0,0,0,0.5)",
                    }}>
                    {ratingOptions.map((o, i) => (
                      <div
                        key={o.value}
                        onClick={() => {
                          setRating(o.value);
                          setRatingOpen(false);
                        }}
                        onMouseEnter={() => setHoverOpt(o.value)}
                        onMouseLeave={() => setHoverOpt(null)}
                        style={{
                          padding: "12px 18px",
                          cursor: "pointer",
                          color: "white",
                          borderTop:
                            i === 0 ? "none" : (
                              "1px solid rgba(255,255,255,0.1)"
                            ),
                          background:
                            hoverOpt === o.value ?
                              "linear-gradient(135deg, #7c3aed, #db2777)"
                            : "transparent",
                        }}>
                        {o.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <input
                type="text"
                placeholder="Write a short review..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                style={{ margin: "6px 0" }}
              />
              <button className="btn" onClick={submitReview}>
                Submit Review
              </button>
              {reviewMsg && <p>{reviewMsg}</p>}
            </div>
          )}
        </div>
      )}

      {user?.role !== "admin" && (
        <>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            style={{ margin: "12px 0" }}
          />
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            {[7, 14, 21, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                style={{
                  flex: 1,
                  padding: "8px 0",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.15)",
                  background:
                    days === d ?
                      "linear-gradient(135deg, #7c3aed, #db2777)"
                    : "#1a1530",
                  color: "white",
                  cursor: "pointer",
                }}>
                {d} days
              </button>
            ))}
          </div>
          <p style={{ marginBottom: 10 }}>
            Charge: ₹{(book.ratePerDay ?? 2) * days * Number(quantity)}
          </p>
          <button className="btn" onClick={borrow}>
            Borrow
          </button>
        </>
      )}
      {message && <p style={{ marginTop: 10 }}>{message}</p>}
    </div>
  );
}

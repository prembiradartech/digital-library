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

export default function BookCard({ book, user, onLogin, onBorrowed }) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const borrow = async () => {
    if (!user) return onLogin();
    try {
      await api.post(`/borrows/${book._id}`, { quantity: Number(quantity) });
      setMessage("✅ Borrowed for 14 days");
      onBorrowed();
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="card">
      <div
        style={{
          height: 220,
          borderRadius: "6px 14px 14px 6px",
          borderLeft: "8px solid rgba(0,0,0,0.35)",
          background:
            covers[book.category] ||
            "linear-gradient(135deg, #8b5cf6, #312e81)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 18,
          marginBottom: 16,
          boxShadow: "0 12px 24px rgba(0,0,0,0.4)",
        }}>
        <h2 style={{ fontSize: "1.35rem" }}>{book.title}</h2>
        <small>{book.author}</small>
      </div>

      <p>{book.category}</p>
      <p>
        Available: {book.availableCopies} / {book.totalCopies}
      </p>

      {user?.role !== "admin" && (
        <>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            style={{ margin: "12px 0" }}
          />
          <button className="btn" onClick={borrow}>
            Borrow
          </button>
        </>
      )}
      {message && <p style={{ marginTop: 10 }}>{message}</p>}
    </div>
  );
}

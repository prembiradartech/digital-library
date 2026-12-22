/** @format */

import { useEffect, useState } from "react";
import api from "./api";

export default function Wishlist({ wishlist, onRemove }) {
  const [saved, setSaved] = useState([]);

  useEffect(() => {
    api
      .get("/wishlist")
      .then((res) => setSaved(res.data))
      .catch(() => setSaved([]));
  }, [wishlist]);

  return (
    <section id="wishlist" style={{ padding: "30px 6%" }}>
      <h2>❤️ My Wishlist</h2>
      {saved.length === 0 && <p>You have no saved books.</p>}
      <div className="grid" style={{ padding: "20px 0" }}>
        {saved.map((book) => (
          <div className="card" key={book._id}>
            <h3>{book.title}</h3>
            <p>{book.author}</p>
            <p>{book.category}</p>
            <p style={{ marginBottom: 10 }}>
              Available: {book.availableCopies} / {book.totalCopies}
            </p>
            <button className="btn" onClick={() => onRemove(book._id)}>
              Remove
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

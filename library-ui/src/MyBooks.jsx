/** @format */

import { useEffect, useState } from "react";
import api from "./api";

export default function MyBooks({ books, onReturned }) {
  const [borrows, setBorrows] = useState([]);
  const [limit, setLimit] = useState("");
  const [message, setMessage] = useState("");

  const load = () =>
    api
      .get("/borrows/my")
      .then((res) =>
        setBorrows(res.data.filter((b) => b.status === "borrowed")),
      )
      .catch(() => setMessage("Please log in again"));

  useEffect(() => {
    load();
  }, [books]);

  useEffect(() => {
    api
      .get("/auth/me")
      .then((res) => setLimit(res.data.borrowLimit || 3))
      .catch(() => setMessage("Please log in again"));
  }, []);

  const saveLimit = async () => {
    try {
      await api.put("/auth/borrow-limit", { borrowLimit: Number(limit) });
      setMessage("✅ Limit saved");
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const giveBack = async (id) => {
    try {
      await api.put(`/borrows/${id}/return`);
      setMessage("✅ Book returned");
      load();
      onReturned();
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <section id="mybooks" style={{ padding: "30px 6%" }}>
      <h2>📘 My Books</h2>

      <div style={{ maxWidth: 260, marginTop: 16 }}>
        <p>My borrow limit</p>
        <input
          type="number"
          min="1"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
        />
        <button className="btn" onClick={saveLimit}>
          Save
        </button>
      </div>
      {message && <p style={{ marginTop: 10 }}>{message}</p>}

      {borrows.length === 0 && <p>You have no borrowed books.</p>}
      <div className="grid" style={{ padding: "20px 0" }}>
        {borrows.map((b) => (
          <div className="card" key={b._id}>
            <h3>{b.book?.title || "Removed book"}</h3>
            <p>Copies: {b.quantity || 1}</p>
            <p>Due: {new Date(b.dueDate).toLocaleDateString("en-IN")}</p>
            <button className="btn" onClick={() => giveBack(b._id)}>
              Return
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

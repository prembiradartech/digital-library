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

  const alerts = borrows
    .map((b) => {
      const qty = b.quantity || 1;
      const diff = Math.ceil(
        (new Date(b.dueDate) - Date.now()) / (24 * 60 * 60 * 1000),
      );
      const daysLate = Math.max(0, -diff);
      const fine = daysLate * (b.lateFinePerDay ?? 5) * qty;
      return { b, diff, daysLate, fine };
    })
    .filter((a) => a.daysLate > 0 || a.diff <= 2)
    .sort((x, y) => x.diff - y.diff);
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
      {alerts.length > 0 && (
        <div className="alert-box">
          {alerts.map(({ b, diff, daysLate, fine }) => (
            <div
              key={b._id}
              className={"alert-item " + (daysLate > 0 ? "late" : "soon")}>
              {daysLate > 0 ?
                <span>
                  ⚠️ <b>{b.book?.title || "Removed book"}</b> is {daysLate}{" "}
                  day(s) late. Fine so far: ₹{fine}
                </span>
              : <span>
                  📅 <b>{b.book?.title || "Removed book"}</b> is due{" "}
                  {diff <= 0 ? "today" : `in ${diff} day(s)`}
                </span>
              }
            </div>
          ))}
        </div>
      )}

      {borrows.length > 0 && (
        <a
          className="btn"
          href="#receipts"
          style={{ display: "inline-block", marginTop: 12 }}>
          🧾 View My Receipts
        </a>
      )}
      {borrows.length === 0 && <p>You have no borrowed books.</p>}
      <div className="grid" style={{ padding: "20px 0" }}>
        {borrows.map((b) => {
          const qty = b.quantity || 1;
          const diff = Math.ceil(
            (new Date(b.dueDate) - Date.now()) / (24 * 60 * 60 * 1000),
          );
          const daysLate = Math.max(0, -diff);
          const charge =
            b.rentalCharge ?? (b.ratePerDay ?? 2) * (b.loanDays ?? 14) * qty;
          const fine = daysLate * (b.lateFinePerDay ?? 5) * qty;

          return (
            <div
              className="card"
              key={b._id}
              style={
                daysLate > 0 ? { border: "2px solid #ef4444" }
                : diff <= 2 ?
                  { border: "2px solid #fbbf24" }
                : undefined
              }>
              <h3>{b.book?.title || "Removed book"}</h3>
              <p>Copies: {qty}</p>
              <p>
                Borrowed: {new Date(b.borrowDate).toLocaleDateString("en-IN")}
              </p>
              <p>
                Return by: {new Date(b.dueDate).toLocaleDateString("en-IN")}
              </p>
              <p>
                {daysLate > 0 ?
                  `⚠️ Late by ${daysLate} day(s)`
                : `⏳ ${diff} day(s) left`}
              </p>
              <p>Charge: ₹{charge}</p>
              <p>Late fine: ₹{fine}</p>
              <p style={{ marginBottom: 10 }}>
                <b>Total: ₹{charge + fine}</b>
              </p>
              <button className="btn" onClick={() => giveBack(b._id)}>
                Return
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

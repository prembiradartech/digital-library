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

  const printReceipt = () => {
    const win = window.open("", "_blank");
    if (!win) return setMessage("Please allow pop-ups to see the receipt");

    const date = (d) => new Date(d).toLocaleDateString("en-IN");
    const safe = (text) => String(text).replace(/</g, "&lt;");
    let total = 0;

    const rows = borrows
      .map((b) => {
        const qty = b.quantity || 1;
        const late = Math.max(
          0,
          Math.ceil((Date.now() - new Date(b.dueDate)) / 86400000),
        );
        const charge =
          b.rentalCharge ?? (b.ratePerDay ?? 2) * (b.loanDays ?? 14) * qty;
        const fine = late * (b.lateFinePerDay ?? 5) * qty;
        total += charge + fine;
        return `<tr><td>${safe(b.book?.title || "Removed book")}</td><td>${qty}</td><td>${date(b.borrowDate)}</td><td>${date(b.dueDate)}</td><td>₹${charge}</td><td>₹${fine}</td></tr>`;
      })
      .join("");

    win.document.write(`
      <title>Library Receipt</title>
      <style>
        body { font-family: Arial; padding: 30px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #999; padding: 8px; text-align: left; }
      </style>
      <h2>Digital Public Library - Borrow Receipt</h2>
      <p>Date: ${date(Date.now())}</p>
      <table>
        <tr><th>Book</th><th>Copies</th><th>Borrowed</th><th>Return by</th><th>Charge</th><th>Late fine</th></tr>
        ${rows}
      </table>
      <h3>Total: ₹${total}</h3>
      <p>Please return each book by its date. Late fine is charged per day.</p>
    `);
    win.document.close();
    win.print();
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

      {borrows.length > 0 && (
        <button
          className="btn"
          style={{ marginTop: 12 }}
          onClick={printReceipt}>
          🧾 Get Receipt
        </button>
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
            <div className="card" key={b._id}>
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

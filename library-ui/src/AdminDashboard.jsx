/** @format */

import { useEffect, useState } from "react";
import api from "./api";

const empty = { title: "", author: "", category: "", totalCopies: 3 };

const styles = `
.panel { margin-top: 30px; padding: 24px; border-radius: 20px; }
.books-panel { background: rgba(6,182,212,0.08); border: 1px solid #06b6d466; }
.records-panel { background: rgba(251,191,36,0.07); border: 1px solid #fbbf2466; }
.tiles { display: grid; gap: 16px; margin-top: 18px;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
.tile { background: #17132b; border-radius: 14px; padding: 16px;
  border-left: 6px solid #06b6d4; transition: 0.3s; }
.tile:hover { transform: translateY(-5px); box-shadow: 0 10px 22px #06b6d444; }
.pill { display: inline-block; padding: 3px 12px; border-radius: 20px;
  font-size: 0.8rem; font-weight: 700; }
.del-btn { display: block; margin-top: 12px; padding: 6px 18px; cursor: pointer;
  border-radius: 8px; border: 1px solid #f87171; background: transparent;
  color: #f87171; font-weight: 700; }
.del-btn:hover { background: #ef4444; color: white; }
.table-wrap { overflow-x: auto; margin-top: 16px; }
.records { width: 100%; border-collapse: collapse; text-align: left; }
.records th { color: #fbbf24; padding: 12px; border-bottom: 2px solid #fbbf2466; }
.records td { padding: 12px; border-bottom: 1px solid #ffffff1a; }
.records tbody tr:hover { background: #ffffff0d; }
.returned { background: #064e3b; color: #6ee7b7; }
.borrowed { background: #78350f; color: #fde68a; }
.overdue { background: #7f1d1d; color: #fca5a5; }
`;

export default function AdminDashboard({ books, onChanged }) {
  const [form, setForm] = useState(empty);
  const [borrows, setBorrows] = useState([]);
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api
      .get("/borrows")
      .then((res) => setBorrows(res.data))
      .catch(() => setMessage("Please log in again"));

    api
      .get("/stats")
      .then((res) => setStats(res.data))
      .catch((err) => console.log(err));
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addBook = async () => {
    try {
      await api.post("/books", {
        ...form,
        totalCopies: Number(form.totalCopies),
      });
      setForm(empty);
      setMessage("✅ Book added");
      onChanged();
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const removeBook = async (id) => {
    if (!window.confirm("Delete this book?")) return;
    try {
      await api.delete(`/books/${id}`);
      setMessage("✅ Book deleted");
      onChanged();
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const statusOf = (r) =>
    r.status === "borrowed" && new Date(r.dueDate) < new Date() ?
      "overdue"
    : r.status;

  return (
    <section id="admin" style={{ padding: "30px 6%" }}>
      <style>{styles}</style>
      <h2>🛠️ Admin Dashboard</h2>
      <div
        style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 16 }}>
        {[
          ["📚 Titles", books.length],
          ["📦 Total Copies", books.reduce((s, b) => s + b.totalCopies, 0)],
          ["✅ Available", books.reduce((s, b) => s + b.availableCopies, 0)],
          [
            "📖 Borrowed",
            books.reduce((s, b) => s + b.totalCopies - b.availableCopies, 0),
          ],
        ].map(([label, value]) => (
          <div
            key={label}
            className="card"
            style={{ flex: "1 1 160px", textAlign: "center" }}>
            <p>{label}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      {stats && (
        <>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              marginTop: 16,
            }}>
            {[
              ["👥 Readers", stats.totalReaders],
              ["⭐ Reviews", stats.totalReviews],
              ["📖 Currently Borrowed", stats.currentlyBorrowed],
              ["⚠️ Overdue", stats.overdue],
            ].map(([label, value]) => (
              <div
                key={label}
                className="card"
                style={{ flex: "1 1 160px", textAlign: "center" }}>
                <p>{label}</p>
                <h2>{value}</h2>
              </div>
            ))}
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <h3 style={{ marginBottom: 12 }}>🏆 Most Borrowed Books</h3>
            {stats.topBooks.length === 0 ?
              <p>No borrows yet.</p>
            : stats.topBooks.map((b, i) => (
                <p key={b.title} style={{ margin: "6px 0" }}>
                  {i + 1}. <b>{b.title}</b> ({b.times} borrowed)
                </p>
              ))
            }
          </div>
        </>
      )}
      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginBottom: 12 }}>Add a Book</h3>
        {[
          "title",
          "author",
          "category",
          "totalCopies",
          "coverUrl",
          "readUrl",
          "description",
        ].map((f) => (
          <input
            key={f}
            name={f}
            placeholder={f}
            type={f === "totalCopies" ? "number" : "text"}
            min={f === "totalCopies" ? 1 : undefined}
            onKeyDown={(e) => {
              if (f === "totalCopies" && ["-", "+", "e", "E"].includes(e.key))
                e.preventDefault();
            }}
            value={form[f] || ""}
            onChange={change}
          />
        ))}

        <button className="btn" onClick={addBook}>
          Add Book
        </button>
        {message && <p style={{ marginTop: 10 }}>{message}</p>}
      </div>

      <div className="panel books-panel">
        <h3>📚 All Books ({books.length})</h3>
        <div className="tiles">
          {books.map((b) => (
            <div className="tile" key={b._id}>
              <h4>{b.title}</h4>
              <p style={{ color: "#b4b4c7", margin: "4px 0 10px" }}>
                {b.author}
              </p>
              <span
                className={`pill ${b.availableCopies > 0 ? "returned" : "overdue"}`}>
                {b.availableCopies} of {b.totalCopies} available
              </span>
              <button className="del-btn" onClick={() => removeBook(b._id)}>
                🗑 Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="panel records-panel">
        <h3>🧾 Borrow Records ({borrows.length})</h3>
        <div className="table-wrap">
          <table className="records">
            <thead>
              <tr>
                <th>Reader</th>
                <th>Book</th>
                <th>Copies</th>
                <th>Due date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {borrows.map((r) => (
                <tr key={r._id}>
                  <td>👤 {r.user?.name || "Removed user"}</td>
                  <td>{r.book?.title || "Removed book"}</td>
                  <td>{r.quantity || 1}</td>
                  <td>{new Date(r.dueDate).toLocaleDateString("en-IN")}</td>
                  <td>
                    <span className={`pill ${statusOf(r)}`}>{statusOf(r)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

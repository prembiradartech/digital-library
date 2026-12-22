/** @format */

import { useEffect, useState } from "react";
import api from "./api";
import showPopup from "./showPopup";

const date = (d) => (d ? new Date(d).toLocaleDateString("en-IN") : "-");

const css = `
.rc-grid { display: grid; gap: 30px; padding: 24px 0; perspective: 1200px;
  grid-template-columns: repeat(auto-fill, minmax(min(520px, 100%), 1fr)); }
.rc-card { width: 100%; max-width: 760px; box-sizing: border-box;
  padding: 2px; border-radius: 22px;
  background: linear-gradient(135deg, #fde68a, #b45309, #a855f7, #fde68a);
  box-shadow: 0 8px 0 #2e1065, 0 20px 32px rgba(0,0,0,.6);
  transition: transform .35s, box-shadow .35s; }
.rc-card:hover { transform: translateY(-6px) rotateX(3deg);
  box-shadow: 0 12px 0 #2e1065, 0 30px 46px rgba(124,58,237,.45); }
.rc-inner { height: 100%; box-sizing: border-box; padding: 14px; border-radius: 20px;
  display: flex; flex-wrap: wrap; gap: 10px; align-content: flex-start;
  background: linear-gradient(160deg, #241a45, #120e24); }
.rc-inner > div:first-child, .rc-total { flex: 1 1 100%; }
.rc-row { display: flex; justify-content: space-between; gap: 10px;
  margin-top: 3px; font-size: .9rem; }
.rc-row span:last-child { text-align: right; word-break: break-word; }
.rc-gold { font-weight: bold; letter-spacing: 1px;
  background: linear-gradient(90deg, #fde68a, #f59e0b, #fde68a);
  -webkit-background-clip: text; background-clip: text; color: transparent; }
.rc-box { flex: 1 1 40%; min-width: 200px; padding: 8px 12px; border-radius: 14px;
  background: rgba(255,255,255,.05);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 6px 14px rgba(0,0,0,.35); }
.rc-total { box-sizing: border-box; padding: 8px 16px; border-radius: 14px;
  display: flex; justify-content: space-between; font-size: 1.1rem; font-weight: bold;
  background: linear-gradient(135deg, #7c3aed, #db2777); box-shadow: 0 4px 0 #581c87; }
.rc-code { display: none; }
`;

function Section({ title, rows }) {
  return (
    <div className="rc-box">
      <small className="rc-gold">{title}</small>
      {rows.map(([label, value]) => (
        <div key={label} className="rc-row">
          <span style={{ opacity: 0.7 }}>{label}</span>
          <span>{value}</span>
        </div>
      ))}
    </div>
  );
}

export default function Receipts({ user, books }) {
  const isAdmin = user?.role === "admin";
  const [borrows, setBorrows] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(isAdmin ? "/borrows" : "/borrows/my")
      .then((res) => {
        setBorrows(res.data);
        setError("");
      })
      .catch(() => setError("Could not load receipts. Please log in again."));
  }, [isAdmin, books]);

  const markPaid = async (id) => {
    try {
      const res = await api.put(`/borrows/${id}/pay`);
      setBorrows((list) =>
        list.map((b) =>
          b._id === id ? { ...b, paid: true, paidAt: res.data.paidAt } : b,
        ),
      );
    } catch (err) {
      showPopup(err.response?.data?.message || "Could not mark as paid");
    }
  };
  const receipts = borrows
    .map((b) => {
      const qty = b.quantity || 1;
      const returned = b.status === "returned";
      const late = Math.max(
        0,
        Math.ceil((Date.now() - new Date(b.dueDate)) / 86400000),
      );
      const charge =
        b.rentalCharge ?? (b.ratePerDay ?? 2) * (b.loanDays ?? 14) * qty;
      const fine =
        returned ? (b.lateFine ?? 0) : late * (b.lateFinePerDay ?? 5) * qty;
      const status =
        returned ? "✅ Returned"
        : late > 0 ? "⚠️ Overdue"
        : "📖 Borrowed";
      return { ...b, qty, returned, charge, fine, status };
    })
    .filter((r) =>
      `${r.book?.title} ${r.user?.name} ${r.user?.email}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );

  const total = receipts.reduce((sum, r) => sum + r.charge + r.fine, 0);

  return (
    <section id="receipts" style={{ padding: "30px 6%" }}>
      <style>{css}</style>
      <h2>🧾 {isAdmin ? "All Receipts" : "My Receipts"}</h2>
      <p style={{ margin: "10px 0" }}>
        {receipts.length} receipt(s) · Total charges: ₹{total}
      </p>

      {isAdmin && (
        <input
          type="text"
          placeholder="Search by reader, email or book..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 360 }}
        />
      )}
      {error && <p>{error}</p>}
      {!error && receipts.length === 0 && <p>No receipts found.</p>}

      <div className="rc-grid">
        {receipts.map((r) => (
          <div className="rc-card" key={r._id}>
            <div className="rc-inner">
              <div style={{ textAlign: "center" }}>
                <div className="rc-gold">📚 DIGITAL PUBLIC LIBRARY</div>
                <small style={{ opacity: 0.7 }}>
                  Receipt #{r._id.slice(-6).toUpperCase()}
                </small>
                <div style={{ marginTop: 6 }}>{r.status}</div>
                <div
                  style={{
                    marginTop: 6,
                    fontWeight: "bold",
                    color: r.paid ? "#86efac" : "#fcd34d",
                  }}>
                  {r.paid ? "✅ Paid" : "⏳ Unpaid"}
                </div>
              </div>
              {isAdmin && (
                <Section
                  title="READER"
                  rows={[
                    ["Name", r.user?.name || "Removed user"],
                    ["Email", r.user?.email || "-"],
                  ]}
                />
              )}
              <Section
                title="BOOK"
                rows={[
                  ["Title", r.book?.title || "Removed book"],
                  ["Copies", r.qty],
                ]}
              />
              <Section
                title="DATES"
                rows={[
                  ["Borrowed", date(r.borrowDate)],
                  ["Return by", date(r.dueDate)],
                  ...(r.returned ? [["Returned on", date(r.returnDate)]] : []),
                ]}
              />
              <Section
                title="PAYMENT"
                rows={[
                  ["Rental charge", `₹${r.charge}`],
                  ["Late fine", `₹${r.fine}`],
                ]}
              />
              <div className="rc-total">
                <span>TOTAL</span>
                <span>₹{r.charge + r.fine}</span>
              </div>
              {isAdmin && !r.paid && (
                <button
                  className="btn"
                  style={{ flex: "1 1 100%" }}
                  onClick={() => markPaid(r._id)}>
                  💰 Mark as Paid
                </button>
              )}{" "}
              <div className="rc-code" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

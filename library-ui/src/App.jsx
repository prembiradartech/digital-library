/** @format */

import { useEffect, useState } from "react";
import api from "./api";
import Login from "./Login";
import BookCard from "./BookCard";
import MyBooks from "./MyBooks";
import AdminDashboard from "./AdminDashboard";
import Welcome from "./Welcome";
import Receipts from "./Receipts";
export default function App() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [topRated, setTopRated] = useState([]);
  const [showLogin, setShowLogin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [entered, setEntered] = useState(
    () => sessionStorage.getItem("entered") === "yes",
  );
  const [user, setUser] = useState(() =>
    JSON.parse(sessionStorage.getItem("user")),
  );

  const loadBooks = () =>
    api
      .get("/books", { params: { search } })
      .then((res) => {
        setBooks(res.data);
        setError("");
      })
      .catch(() => setError("Could not load books. Check the backend."));

  useEffect(() => {
    loadBooks();
  }, [search]);

  useEffect(() => {
    api
      .get("/reviews/top/rated")
      .then((res) => setTopRated(res.data))
      .catch((err) => console.log(err));
  }, []);

  const logout = () => {
    sessionStorage.clear();
    setUser(null);
    setEntered(false);
  };

  if (!entered)
    return (
      <Welcome
        onEnter={() => {
          sessionStorage.setItem("entered", "yes");
          setEntered(true);
        }}
      />
    );
  if (!user)
    return (
      <Login
        onClose={() => {
          sessionStorage.removeItem("entered");
          setEntered(false);
        }}
        onLogin={(data) => setUser(data)}
      />
    );

  return (
    <>
      <nav className="navbar">
        <div className="logo">📚 Digital Library</div>
        <div className="nav-links">
          {user ?
            <span>👤 {user.name}</span>
          : <button className="btn auth-btn" onClick={() => setShowLogin(true)}>
              Login
            </button>
          }
          <div className="dropdown">
            <button className="btn" onClick={() => setMenuOpen(!menuOpen)}>
              ☰ Menu
            </button>
            {menuOpen && (
              <div className="dropdown-menu" onClick={() => setMenuOpen(false)}>
                <a href="#top">🏠 Home</a>
                <a href="#books">📖 Books</a>
                {user && user.role !== "admin" && (
                  <a href="#mybooks">📘 My Books</a>
                )}
                {user?.role === "admin" && (
                  <a href="#admin">🛠️ Admin Dashboard</a>
                )}
                <a href="#receipts">
                  🧾 {user.role === "admin" ? "All Receipts" : "My Receipts"}
                </a>
                {user && <button onClick={logout}>🚪 Logout</button>}
              </div>
            )}
          </div>
        </div>
      </nav>

      {showLogin && (
        <Login
          onClose={() => setShowLogin(false)}
          onLogin={(data) => {
            setUser(data);
            setShowLogin(false);
          }}
        />
      )}

      <section className="hero" id="top">
        <h1>Read Beyond Limits</h1>
        <p>Discover, borrow and enjoy books from anywhere, anytime.</p>
        <a className="btn" href="#books">
          Explore Books
        </a>
      </section>

      {topRated.length > 0 && (
        <section style={{ padding: "30px 6% 0" }}>
          <h2>🏆 Top Rated Books</h2>
          <div
            style={{
              display: "grid",
              gap: 16,
              marginTop: 16,
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            }}>
            {topRated.map((t) => (
              <div className="card" key={t.book._id}>
                <h3>{t.book.title}</h3>
                <p>{t.book.author}</p>
                <p style={{ marginTop: 8 }}>
                  ⭐ {t.average} ({t.count}{" "}
                  {t.count === 1 ? "review" : "reviews"})
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
      <div id="books" style={{ padding: "0 6%", marginTop: 30 }}>
        <input
          placeholder="🔍 Search by title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {error && <p>{error}</p>}
      </div>

      <div className="grid book-grid">
        {books.map((book) => (
          <BookCard
            key={book._id}
            book={book}
            user={user}
            onLogin={() => setShowLogin(true)}
            onBorrowed={loadBooks}
          />
        ))}
      </div>

      {user && user.role !== "admin" && (
        <MyBooks key={user._id} books={books} onReturned={loadBooks} />
      )}

      {user?.role === "admin" && (
        <AdminDashboard books={books} onChanged={loadBooks} />
      )}
      <Receipts user={user} books={books} />
    </>
  );
}

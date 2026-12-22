/** @format */

import { useEffect, useState } from "react";
import api from "./api";
import showPopup from "./showPopup";
import Login from "./Login";
import BookCard from "./BookCard";
import MyBooks from "./MyBooks";
import AdminDashboard from "./AdminDashboard";
import Welcome from "./Welcome";
import Receipts from "./Receipts";
import Wishlist from "./Wishlist";
export default function App() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [topRated, setTopRated] = useState([]);
  const [showLogin, setShowLogin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("none");
  const [sortOpen, setSortOpen] = useState(false);
  const [user, setUser] = useState(() =>
    JSON.parse(sessionStorage.getItem("user")),
  );
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    if (!user || user.role === "admin") {
      setWishlist([]);
      return;
    }
    api
      .get("/wishlist")
      .then((res) => setWishlist(res.data.map((b) => b._id)))
      .catch(() => setWishlist([]));
  }, [user]);

  const toggleWishlist = async (id) => {
    const saved = wishlist.includes(id);
    try {
      if (saved) await api.delete(`/wishlist/${id}`);
      else await api.post(`/wishlist/${id}`);
      setWishlist((list) =>
        saved ? list.filter((x) => x !== id) : [...list, id],
      );
    } catch (err) {
      showPopup(err.response?.data?.message || "Could not update wishlist");
    }
  };
  const sortOptions = [
    { value: "none", label: "Sort: Default" },
    { value: "title", label: "Title A-Z" },
    { value: "rating", label: "Top rated" },
    { value: "available", label: "Most available" },
  ];
  const [entered, setEntered] = useState(
    () => sessionStorage.getItem("entered") === "yes",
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

  const categories = [
    "All",
    ...new Set(books.map((b) => b.category).filter(Boolean)),
  ];

  const visibleBooks = books
    .filter((b) => category === "All" || b.category === category)
    .sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "available")
        return (b.availableCopies || 0) - (a.availableCopies || 0);
      if (sortBy === "rating") {
        const ra = topRated.find((t) => t.book._id === a._id)?.average || 0;
        const rb = topRated.find((t) => t.book._id === b._id)?.average || 0;
        return rb - ra;
      }
      return 0;
    });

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
                {user && user.role !== "admin" && (
                  <a href="#wishlist">❤️ My Wishlist ({wishlist.length})</a>
                )}
                {user?.role === "admin" && (
                  <a href="#admin">🛠️ Admin Dashboard</a>
                )}
                {user && (
                  <a href="#receipts">
                    🧾 {user.role === "admin" ? "All Receipts" : "My Receipts"}
                  </a>
                )}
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
        <div className="category-panel">
          <h3 className="panel-title">📂 Browse by Category</h3>
          <div className="category-list">
            {categories.map((c) => (
              <button
                key={c}
                className={
                  "btn category-btn" + (category === c ? " active" : "")
                }
                onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>

          <div className="sort-row">
            <span className="sort-label">Sort by</span>
            <div className="sort-wrap">
              <button
                className="sort-select"
                onClick={() => setSortOpen(!sortOpen)}
                onBlur={() => setSortOpen(false)}>
                {sortOptions.find((o) => o.value === sortBy).label}
              </button>
              {sortOpen && (
                <div className="sort-menu">
                  {sortOptions.map((o) => (
                    <div
                      key={o.value}
                      className={
                        "sort-item" + (sortBy === o.value ? " active" : "")
                      }
                      onMouseDown={() => {
                        setSortBy(o.value);
                        setSortOpen(false);
                      }}>
                      {o.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid book-grid">
        {visibleBooks.map((book) => (
          <BookCard
            saved={wishlist.includes(book._id)}
            onToggleWishlist={toggleWishlist}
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
      {user && user.role !== "admin" && (
        <Wishlist wishlist={wishlist} onRemove={toggleWishlist} />
      )}

      {user?.role === "admin" && (
        <AdminDashboard books={books} onChanged={loadBooks} />
      )}
      <Receipts user={user} books={books} />
    </>
  );
}

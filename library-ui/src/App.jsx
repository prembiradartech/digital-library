/** @format */

import { useEffect, useState } from "react";
import api from "./api";
import Login from "./Login";
import BookCard from "./BookCard";
import MyBooks from "./MyBooks";
import AdminDashboard from "./AdminDashboard";
import Welcome from "./Welcome";

export default function App() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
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

      <div id="books" style={{ padding: "0 6%" }}>
        <input
          placeholder="🔍 Search by title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {error && <p>{error}</p>}
      </div>

      <div className="grid">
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
    </>
  );
}

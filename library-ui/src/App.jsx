/** @format */

import { useEffect, useState } from "react";
import api from "./api";
import Login from "./Login";
import BookCard from "./BookCard";
import MyBooks from "./MyBooks";
import AdminDashboard from "./AdminDashboard";

export default function App() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState(() =>
    JSON.parse(sessionStorage.getItem("user")),
  );

  useEffect(() => {
    api
      .get("/books", { params: { search } })
      .then((res) => {
        setBooks(res.data);
        setError("");
      })
      .catch(() => setError("Could not load books. Check the backend."));
  }, [search]);

  const logout = () => {
    sessionStorage.clear();
    setUser(null);
  };

  return (
    <>
      <nav className="navbar">
        <div className="logo">📚 Digital Library</div>
        <div className="nav-links">
          <a href="#top">Home</a>
          <a href="#books">Books</a>
          {user ?
            <>
              <span>👤 {user.name}</span>
              <button className="btn" onClick={logout}>
                Logout
              </button>
            </>
          : <button className="btn auth-btn" onClick={() => setShowLogin(true)}>
              Login
            </button>
          }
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
            onBorrowed={() =>
              api
                .get("/books", { params: { search } })
                .then((res) => setBooks(res.data))
            }
          />
        ))}
      </div>
      {user && user.role !== "admin" && (
        <MyBooks
          key={user._id}
          books={books}
          onReturned={() =>
            api
              .get("/books", { params: { search } })
              .then((res) => setBooks(res.data))
          }
        />
      )}
      {user?.role === "admin" && (
        <AdminDashboard
          books={books}
          onChanged={() =>
            api
              .get("/books", { params: { search } })
              .then((res) => setBooks(res.data))
          }
        />
      )}
    </>
  );
}

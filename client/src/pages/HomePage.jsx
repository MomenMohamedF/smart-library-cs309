import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  deleteBook,
  fetchBooks,
  fetchLibraryStats,
} from "../services/api";
import Navbar from "../components/Navbar";
import BookCard from "../components/BookCard";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import { Icon } from "../components/LibraryArtwork";
import "../styles/LibraryWorkspace.css";

export default function HomePage() {
  const { user, token } = useAuth();
  const { items: cartItems, addToCart } = useCart();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableCopies: 0,
    digitalTitles: 0,
    totalReviews: 0,
    activeLoans: 0,
  });
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookToDelete, setBookToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isLibrarian = user?.role === "librarian";

  async function loadHomeData() {
    setLoading(true);
    setError("");
    try {
      const [statsRes, booksRes] = await Promise.all([
        fetchLibraryStats(),
        fetchBooks(),
      ]);
      setStats(statsRes.stats);
      setFeaturedBooks((booksRes.books || []).slice(0, 3));
    } catch (err) {
      setError(err.message || "Could not load library dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHomeData();
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : "/catalog");
  };

  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteBook(token, bookToDelete.id);
      setBookToDelete(null);
      await loadHomeData();
    } catch (err) {
      setDeleteError(err.message || "Could not delete book.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="sl-shell">
      <Navbar />

      <main className="sl-container">
        <section className="sl-hero-card">
          <div>
            <p className="sl-eyebrow">Smart Library &amp; E-Library</p>
            <h1>
              Welcome back, <em>{user?.name?.split(" ")[0] || "Reader"}.</em>
            </h1>
            <p className="sl-hero-lead">
              Search university titles, inspect physical copy stock in real time,
              add books to your reservation basket, and read approved digital
              materials online.
            </p>

            <form className="sl-hero-search" onSubmit={handleQuickSearch}>
              <div className="sl-hero-search-input">
                <Icon name="search" className="sl-input-icon" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search titles, authors, or ISBN..."
                  aria-label="Quick catalog search"
                />
              </div>
              <button type="submit" className="sl-hero-gold-btn">
                Search catalog
              </button>
            </form>
          </div>

          <aside className="sl-hero-side">
            <h3>
              {isLibrarian ? "Librarian Desk Workflow" : "Borrowing Workflow"}
            </h3>
            {isLibrarian ? (
              <ol>
                <li>Add or edit catalog books and upload cover images.</li>
                <li>Open the Basket / Loans Desk to check out reserved books.</li>
                <li>Record returns to restore available copy stock.</li>
              </ol>
            ) : (
              <ol>
                <li>Search the catalog and check real-time copy availability.</li>
                <li>Add physical copies to your reservation basket and submit.</li>
                <li>Pick up at the library desk and review books you used.</li>
              </ol>
            )}
          </aside>
        </section>

        <section className="sl-stats-grid" aria-label="Library summary">
          <div className="sl-stat-card">
            <span className="sl-stat-value">{stats.totalBooks}</span>
            <span className="sl-stat-label">Catalog Titles</span>
          </div>
          <div className="sl-stat-card">
            <span className="sl-stat-value">{stats.availableCopies}</span>
            <span className="sl-stat-label">Available Physical Copies</span>
          </div>
          <div className="sl-stat-card">
            <span className="sl-stat-value">{stats.digitalTitles}</span>
            <span className="sl-stat-label">Online E-Book Resources</span>
          </div>
          <div className="sl-stat-card">
            <span className="sl-stat-value">{stats.totalReviews}</span>
            <span className="sl-stat-label">Borrower Reviews</span>
          </div>
        </section>

        <div className="sl-page-head">
          <div>
            <p className="sl-eyebrow">Featured collection</p>
            <h1>
              Recently added <em>titles.</em>
            </h1>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {isLibrarian && (
              <Link to="/books/new" className="sl-btn-primary">
                <Icon name="plus" className="sl-btn-icon" />
                Add new book
              </Link>
            )}
            <Link to="/catalog" className="sl-btn-outline">
              Browse full catalog
              <Icon name="arrow" className="sl-btn-icon" />
            </Link>
          </div>
        </div>

        {error && (
          <p className="sl-banner sl-banner-error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="sl-empty-note">Loading library catalog...</p>
        ) : featuredBooks.length === 0 ? (
          <p className="sl-empty-note">No books in the catalog yet.</p>
        ) : (
          <div className="sl-books-grid">
            {featuredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isLibrarian={isLibrarian}
                inCart={cartItems.some((item) => item.bookId === book.id)}
                onAddToCart={(b) => addToCart(b, 1)}
                onDeleteRequest={(b) => {
                  setDeleteError("");
                  setBookToDelete(b);
                }}
              />
            ))}
          </div>
        )}
      </main>

      <ConfirmDeleteModal
        book={bookToDelete}
        deleting={deleting}
        error={deleteError}
        onCancel={() => setBookToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

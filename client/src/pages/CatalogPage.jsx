import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { deleteBook, fetchBooks } from "../services/api";
import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import BookCard from "../components/BookCard";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import { Icon } from "../components/LibraryArtwork";
import "../styles/LibraryWorkspace.css";

export default function CatalogPage() {
  const { user, token } = useAuth();
  const { items: cartItems, addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [category, setCategory] = useState("all");
  const [resourceType, setResourceType] = useState("all");
  const [availableOnly, setAvailableOnly] = useState(false);

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [bookToDelete, setBookToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isLibrarian = user?.role === "librarian";

  async function loadCatalog() {
    setLoading(true);
    setError("");
    try {
      const res = await fetchBooks({
        q: query,
        category,
        resourceType,
        availableOnly,
      });
      setBooks(res.books || []);
      setCategories(res.categories || []);
    } catch (err) {
      setError(err.message || "Failed to load catalog.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCatalog();
    }, 180);
    return () => clearTimeout(timer);
  }, [query, category, resourceType, availableOnly]);

  const handleQueryChange = (value) => {
    setQuery(value);
    if (value.trim()) {
      setSearchParams({ q: value.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleReset = () => {
    setQuery("");
    setCategory("all");
    setResourceType("all");
    setAvailableOnly(false);
    setSearchParams({}, { replace: true });
  };

  const handleAddToCart = (book) => {
    if (addToCart(book, 1)) {
      setNotice(`Added "${book.title}" to your reservation basket.`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteBook(token, bookToDelete.id);
      setNotice(`Removed "${bookToDelete.title}" from the catalog.`);
      setBookToDelete(null);
      await loadCatalog();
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
        <div className="sl-page-head">
          <div>
            <p className="sl-eyebrow">Search &amp; Items List</p>
            <h1>
              Library <em>catalog.</em>
            </h1>
            <p className="sl-subtitle">
              Browse physical books and approved online e-books, check copy
              availability, and reserve copies.
            </p>
          </div>

          {isLibrarian && (
            <Link to="/books/new" className="sl-btn-primary">
              <Icon name="plus" className="sl-btn-icon" />
              Add book
            </Link>
          )}
        </div>

        <SearchBar
          query={query}
          onQueryChange={handleQueryChange}
          category={category}
          onCategoryChange={setCategory}
          categories={categories}
          resourceType={resourceType}
          onResourceTypeChange={setResourceType}
          availableOnly={availableOnly}
          onAvailableOnlyChange={setAvailableOnly}
          onReset={handleReset}
        />

        {notice && (
          <p className="sl-banner sl-banner-success" role="status">
            {notice}
          </p>
        )}

        {error && (
          <p className="sl-banner sl-banner-error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="sl-empty-note">Searching library catalog...</p>
        ) : books.length === 0 ? (
          <p className="sl-empty-note">
            No matching books found. Try clearing your search or filters.
          </p>
        ) : (
          <div className="sl-books-grid">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isLibrarian={isLibrarian}
                inCart={cartItems.some((item) => item.bookId === book.id)}
                onAddToCart={handleAddToCart}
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

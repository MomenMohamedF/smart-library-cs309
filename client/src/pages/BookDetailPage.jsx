import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  deleteBook,
  fetchBookById,
  fetchBookReviews,
  resolveAssetUrl,
} from "../services/api";
import Navbar from "../components/Navbar";
import ReviewsSection from "../components/ReviewsSection";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import { Icon } from "../components/LibraryArtwork";
import "../styles/LibraryWorkspace.css";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { items: cartItems, addToCart } = useCart();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [basketNotice, setBasketNotice] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isLibrarian = user?.role === "librarian";

  useEffect(() => {
    let active = true;

    async function loadDetail() {
      setLoading(true);
      setError("");
      try {
        const [bookRes, reviewsRes] = await Promise.all([
          fetchBookById(id),
          fetchBookReviews(id),
        ]);
        if (active) {
          setBook(bookRes.book);
          setReviews(reviewsRes.reviews || []);
        }
      } catch (err) {
        if (active) setError(err.message || "Book not found.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDetail();
    return () => {
      active = false;
    };
  }, [id]);

  const handleAdd = () => {
    if (book && addToCart(book, 1)) {
      setBasketNotice(`"${book.title}" added to your reservation basket.`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!book) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteBook(token, book.id);
      navigate("/catalog", { replace: true });
    } catch (err) {
      setDeleteError(err.message || "Could not delete book.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="sl-shell">
        <Navbar />
        <main className="sl-container">
          <p className="sl-empty-note">Loading book details...</p>
        </main>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="sl-shell">
        <Navbar />
        <main className="sl-container">
          <p className="sl-banner sl-banner-error">{error || "Book not found."}</p>
          <Link to="/catalog" className="sl-btn-outline">
            Back to catalog
          </Link>
        </main>
      </div>
    );
  }

  const coverSrc = resolveAssetUrl(book.coverImage);
  const canReserve = book.resourceType !== "digital" && book.availableCopies > 0;
  const inCart = cartItems.some((item) => item.bookId === book.id);

  return (
    <div className="sl-shell">
      <Navbar />

      <main className="sl-container">
        <div style={{ marginBottom: "18px" }}>
          <Link to="/catalog" className="sl-text-btn">
            ← Back to catalog
          </Link>
        </div>

        <section className="sl-card" style={{ marginBottom: "28px" }}>
          <div className="sl-detail-grid" style={{ marginBottom: 0 }}>
            <div className="sl-detail-cover">
              {coverSrc ? (
                <img src={coverSrc} alt={`${book.title} cover`} />
              ) : (
                <div className="sl-book-cover-fallback">
                  <Icon name="book" className="sl-fallback-icon" />
                  <span>{book.category}</span>
                </div>
              )}
            </div>

            <div>
              <p className="sl-eyebrow">{book.category}</p>
              <h1
                style={{
                  margin: "0 0 6px",
                  color: "#102b3f",
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontSize: "clamp(1.8rem, 3vw, 2.4rem)",
                }}
              >
                {book.title}
              </h1>
              <p style={{ margin: "0 0 16px", color: "#6f7c85", fontSize: "1rem" }}>
                by <strong>{book.author}</strong>
              </p>

              <p style={{ margin: "0 0 18px", lineHeight: 1.65 }}>{book.description}</p>

              <div className="sl-detail-specs">
                <div>
                  <span className="sl-spec-label">Format</span>
                  <span className="sl-spec-value" style={{ textTransform: "capitalize" }}>
                    {book.resourceType === "both"
                      ? "Physical + Digital E-Book"
                      : book.resourceType}
                  </span>
                </div>
                <div>
                  <span className="sl-spec-label">Copy Availability</span>
                  <span className="sl-spec-value">
                    {book.resourceType === "digital"
                      ? "Unlimited online access"
                      : `${book.availableCopies} of ${book.totalCopies} available`}
                  </span>
                </div>
                <div>
                  <span className="sl-spec-label">ISBN</span>
                  <span className="sl-spec-value">{book.isbn || "—"}</span>
                </div>
                <div>
                  <span className="sl-spec-label">Shelf / Code</span>
                  <span className="sl-spec-value">{book.shelfLocation || "—"}</span>
                </div>
                <div>
                  <span className="sl-spec-label">Publisher</span>
                  <span className="sl-spec-value">{book.publisher || "—"}</span>
                </div>
                <div>
                  <span className="sl-spec-label">Year</span>
                  <span className="sl-spec-value">{book.publishedYear || "—"}</span>
                </div>
              </div>

              {basketNotice && (
                <p className="sl-banner sl-banner-success" role="status">
                  {basketNotice}{" "}
                  <Link to="/cart" style={{ color: "inherit", fontWeight: 700 }}>
                    Review basket →
                  </Link>
                </p>
              )}

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {book.resourceType !== "digital" && (
                  <button
                    type="button"
                    className="sl-btn-primary"
                    disabled={!canReserve}
                    onClick={handleAdd}
                  >
                    <Icon name="cart" className="sl-btn-icon" />
                    {!canReserve
                      ? "Out of stock"
                      : inCart
                      ? "Add another / in basket"
                      : "Add to reservation basket"}
                  </button>
                )}

                {isLibrarian && (
                  <>
                    <Link to={`/books/${book.id}/edit`} className="sl-btn-outline">
                      <Icon name="edit" className="sl-btn-icon" />
                      Edit book
                    </Link>
                    <button
                      type="button"
                      className="sl-btn-danger"
                      onClick={() => {
                        setDeleteError("");
                        setShowDeleteModal(true);
                      }}
                    >
                      <Icon name="trash" className="sl-btn-icon" />
                      Delete book
                    </button>
                  </>
                )}
              </div>

              {(book.resourceType === "digital" || book.resourceType === "both") && (
                <div className="sl-ebook-box">
                  <h3>Approved Digital E-Library Access</h3>
                  <p>
                    {book.digitalExcerpt ||
                      "Digital edition approved for online academic reading."}
                  </p>
                  {book.digitalUrl && (
                    <p style={{ marginTop: "10px" }}>
                      <a
                        href={book.digitalUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: "#b58b4c", fontWeight: 700 }}
                      >
                        Open full digital resource ↗
                      </a>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        <ReviewsSection
          bookId={book.id}
          reviews={reviews}
          averageRating={book.averageRating || 0}
          reviewCount={book.reviewCount || 0}
          user={user}
          token={token}
          onReviewsUpdated={({ reviews: nextReviews, averageRating, reviewCount }) => {
            setReviews(nextReviews);
            setBook((prev) =>
              prev ? { ...prev, averageRating, reviewCount } : prev
            );
          }}
        />
      </main>

      <ConfirmDeleteModal
        book={showDeleteModal ? book : null}
        deleting={deleting}
        error={deleteError}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

import { Link } from "react-router-dom";
import { resolveAssetUrl } from "../services/api";
import { Icon } from "./LibraryArtwork";

const TYPE_LABELS = {
  physical: "Physical",
  digital: "E-Book",
  both: "Print + Digital",
};

export default function BookCard({
  book,
  isLibrarian = false,
  inCart = false,
  onAddToCart,
  onDeleteRequest,
}) {
  const canReserve = book.resourceType !== "digital" && book.availableCopies > 0;
  const coverSrc = resolveAssetUrl(book.coverImage);

  return (
    <article className="sl-book-card">
      <Link to={`/books/${book.id}`} className="sl-book-cover-link">
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={`${book.title} cover`}
            className="sl-book-cover-img"
          />
        ) : (
          <div className="sl-book-cover-fallback">
            <Icon name="book" className="sl-fallback-icon" />
            <span>{book.category}</span>
          </div>
        )}
        <span className={`sl-type-badge sl-type-${book.resourceType}`}>
          {TYPE_LABELS[book.resourceType] || "Physical"}
        </span>
      </Link>

      <div className="sl-book-body">
        <div className="sl-book-meta-row">
          <span className="sl-book-category">{book.category}</span>
          <span className="sl-book-rating">
            <Icon name="star" className="sl-star-icon" filled={book.reviewCount > 0} />
            {book.reviewCount > 0
              ? `${book.averageRating.toFixed(1)} (${book.reviewCount})`
              : "No reviews"}
          </span>
        </div>

        <h3 className="sl-book-title">
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="sl-book-author">by {book.author}</p>
        <p className="sl-book-desc">{book.description}</p>

        <div className="sl-book-availability">
          {book.resourceType === "digital" ? (
            <span className="sl-avail-pill sl-avail-digital">
              Available online anytime
            </span>
          ) : (
            <span
              className={
                book.availableCopies > 0
                  ? "sl-avail-pill sl-avail-ok"
                  : "sl-avail-pill sl-avail-out"
              }
            >
              {book.availableCopies} of {book.totalCopies} copies available
            </span>
          )}
        </div>

        <div className="sl-book-actions">
          <Link to={`/books/${book.id}`} className="sl-btn-outline">
            View details
          </Link>

          {book.resourceType !== "digital" && (
            <button
              type="button"
              className="sl-btn-primary"
              disabled={!canReserve}
              onClick={() => onAddToCart(book)}
            >
              <Icon name="cart" className="sl-btn-icon" />
              {!canReserve ? "Out of stock" : inCart ? "Added" : "Add to basket"}
            </button>
          )}
        </div>

        {isLibrarian && (
          <div className="sl-librarian-row">
            <Link to={`/books/${book.id}/edit`} className="sl-text-btn">
              <Icon name="edit" className="sl-btn-icon" />
              Edit
            </Link>
            <button
              type="button"
              className="sl-text-btn sl-text-danger"
              onClick={() => onDeleteRequest(book)}
            >
              <Icon name="trash" className="sl-btn-icon" />
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

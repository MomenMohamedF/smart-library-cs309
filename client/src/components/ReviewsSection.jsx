import { useState } from "react";
import { deleteBookReview, submitBookReview } from "../services/api";
import { Icon } from "./LibraryArtwork";

export default function ReviewsSection({
  bookId,
  reviews,
  averageRating,
  reviewCount,
  user,
  token,
  onReviewsUpdated,
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (comment.trim().length < 3) {
      setError("Write at least 3 characters for your review.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await submitBookReview(token, bookId, { rating, comment });
      setComment("");
      setRating(5);
      onReviewsUpdated({
        reviews: [data.review, ...reviews],
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      });
    } catch (err) {
      setError(err.message || "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      const data = await deleteBookReview(token, reviewId);
      onReviewsUpdated({
        reviews: reviews.filter((r) => r.id !== reviewId),
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      });
    } catch (err) {
      setError(err.message || "Could not delete review.");
    }
  };

  return (
    <section className="sl-card sl-reviews-section" aria-label="Borrower reviews">
      <div className="sl-reviews-header">
        <div>
          <p className="sl-eyebrow">Reader feedback</p>
          <h2>Borrower Reviews</h2>
        </div>
        <div className="sl-rating-summary">
          <Icon name="star" className="sl-star-lg" filled={reviewCount > 0} />
          <strong>{reviewCount > 0 ? averageRating.toFixed(1) : "—"}</strong>
          <span>
            ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      <form className="sl-review-form" onSubmit={handleSubmit} noValidate>
        <div className="sl-star-picker" role="group" aria-label="Select star rating">
          <span className="sl-picker-label">Your rating:</span>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={
                star <= rating ? "sl-star-btn sl-star-btn-active" : "sl-star-btn"
              }
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
            >
              <Icon name="star" className="sl-star-pick-icon" filled={star <= rating} />
            </button>
          ))}
        </div>

        <textarea
          className="sl-textarea"
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            if (error) setError("");
          }}
          placeholder="Share how useful this book or digital resource was for your study..."
          rows={3}
          maxLength={1000}
        />

        {error && (
          <p className="sl-hint sl-hint-err" role="alert">
            {error}
          </p>
        )}

        <div className="sl-form-actions">
          <button type="submit" className="sl-btn-primary" disabled={submitting}>
            {submitting ? "Submitting..." : "Post review"}
          </button>
        </div>
      </form>

      <div className="sl-reviews-list">
        {reviews.length === 0 ? (
          <p className="sl-empty-note">
            No reviews yet. Be the first borrower to review this title.
          </p>
        ) : (
          reviews.map((rev) => {
            const canDelete =
              rev.userId === user?.id || user?.role === "librarian";
            return (
              <article key={rev.id} className="sl-review-item">
                <div className="sl-review-top">
                  <div>
                    <strong>{rev.reviewerName}</strong>
                    <span className="sl-review-role">{rev.reviewerRole}</span>
                  </div>
                  <div className="sl-review-right">
                    <span className="sl-review-stars" aria-label={`${rev.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Icon
                          key={n}
                          name="star"
                          className={
                            n <= rev.rating
                              ? "sl-star-sm sl-star-filled"
                              : "sl-star-sm sl-star-empty"
                          }
                          filled={n <= rev.rating}
                        />
                      ))}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        className="sl-text-btn sl-text-danger"
                        onClick={() => handleDelete(rev.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                <p className="sl-review-comment">{rev.comment}</p>
                <span className="sl-review-date">
                  {new Date(rev.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

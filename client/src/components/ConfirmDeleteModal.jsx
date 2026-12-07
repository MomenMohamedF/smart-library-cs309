export default function ConfirmDeleteModal({
  book,
  deleting,
  error,
  onCancel,
  onConfirm,
}) {
  if (!book) return null;

  return (
    <div className="sl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="sl-modal-card">
        <p className="sl-eyebrow">Confirm deletion</p>
        <h2 id="delete-modal-title">Remove book from catalog?</h2>
        <p className="sl-modal-text">
          You are about to permanently delete <strong>{book.title}</strong> by{" "}
          {book.author}. Associated reviews will also be removed.
        </p>

        {error && (
          <p className="sl-banner sl-banner-error" role="alert">
            {error}
          </p>
        )}

        <div className="sl-modal-actions">
          <button
            type="button"
            className="sl-btn-outline"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="sl-btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? "Removing..." : "Delete book"}
          </button>
        </div>
      </div>
    </div>
  );
}

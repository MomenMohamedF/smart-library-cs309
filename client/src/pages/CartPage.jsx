import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  cancelReservation,
  checkoutReservation,
  fetchReservations,
  resolveAssetUrl,
  returnReservation,
  submitReservation,
} from "../services/api";
import Navbar from "../components/Navbar";
import { Icon } from "../components/LibraryArtwork";
import "../styles/LibraryWorkspace.css";

const STATUS_LABELS = {
  reserved: "Reserved",
  checked_out: "Checked Out",
  returned: "Returned",
  cancelled: "Cancelled",
};

export default function CartPage() {
  const { user, token } = useAuth();
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const isLibrarian = user?.role === "librarian";

  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [basketMessage, setBasketMessage] = useState({ type: "", text: "" });

  const [scope, setScope] = useState(isLibrarian ? "all" : "mine");
  const [reservations, setReservations] = useState([]);
  const [loadingRes, setLoadingRes] = useState(true);
  const [actionId, setActionId] = useState("");
  const [resMessage, setResMessage] = useState({ type: "", text: "" });

  async function loadReservations(activeScope = scope) {
    setLoadingRes(true);
    try {
      const res = await fetchReservations(token, activeScope);
      setReservations(res.reservations || []);
    } catch (err) {
      setResMessage({
        type: "error",
        text: err.message || "Could not load reservations.",
      });
    } finally {
      setLoadingRes(false);
    }
  }

  useEffect(() => {
    loadReservations(scope);
  }, [scope]);

  const handleSubmitBasket = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setBasketMessage({ type: "", text: "" });
    try {
      const payload = {
        items: items.map((item) => ({
          bookId: item.bookId,
          quantity: item.quantity,
        })),
        notes,
      };
      const res = await submitReservation(token, payload);
      clearCart();
      setNotes("");
      setBasketMessage({
        type: "success",
        text: res.message || "Reservation request submitted.",
      });
      await loadReservations(scope);
    } catch (err) {
      setBasketMessage({
        type: "error",
        text: err.message || "Could not submit reservation.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const runReservationAction = async (id, fn) => {
    setActionId(id);
    setResMessage({ type: "", text: "" });
    try {
      const res = await fn(token, id);
      setResMessage({
        type: "success",
        text: res.message || "Reservation updated.",
      });
      await loadReservations(scope);
    } catch (err) {
      setResMessage({
        type: "error",
        text: err.message || "Could not update reservation.",
      });
    } finally {
      setActionId("");
    }
  };

  return (
    <div className="sl-shell">
      <Navbar />

      <main className="sl-container">
        <div className="sl-page-head">
          <div>
            <p className="sl-eyebrow">Add to Cart &amp; Loans Desk</p>
            <h1>
              Reservation <em>basket.</em>
            </h1>
            <p className="sl-subtitle">
              Review selected physical books, submit reservation requests, and
              track check-outs &amp; returns.
            </p>
          </div>
          <Link to="/catalog" className="sl-btn-outline">
            Continue browsing
          </Link>
        </div>

        <div className="sl-cart-layout">
          <section className="sl-card">
            <h2
              style={{
                margin: "0 0 14px",
                color: "#102b3f",
                fontFamily: '"Playfair Display", Georgia, serif',
              }}
            >
              Selected Books ({items.length})
            </h2>

            {basketMessage.text && (
              <p className={`sl-banner sl-banner-${basketMessage.type}`} role="status">
                {basketMessage.text}
              </p>
            )}

            {items.length === 0 ? (
              <p className="sl-empty-note">
                Your reservation basket is empty.{" "}
                <Link to="/catalog" style={{ color: "#b58b4c", fontWeight: 700 }}>
                  Browse the catalog
                </Link>{" "}
                to add books.
              </p>
            ) : (
              <form onSubmit={handleSubmitBasket}>
                <div className="sl-cart-list" style={{ marginBottom: "18px" }}>
                  {items.map((item) => {
                    const thumb = resolveAssetUrl(item.coverImage);
                    return (
                      <div key={item.bookId} className="sl-cart-item">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.title}
                            className="sl-cart-thumb"
                          />
                        ) : (
                          <div
                            className="sl-cart-thumb"
                            style={{
                              display: "grid",
                              placeItems: "center",
                              color: "#d7b477",
                            }}
                          >
                            <Icon name="book" className="sl-btn-icon" />
                          </div>
                        )}

                        <div className="sl-cart-info">
                          <h3>
                            <Link
                              to={`/books/${item.bookId}`}
                              style={{ color: "inherit", textDecoration: "none" }}
                            >
                              {item.title}
                            </Link>
                          </h3>
                          <p>
                            {item.author} · {item.availableCopies} available
                          </p>
                        </div>

                        <div className="sl-qty-controls">
                          <button
                            type="button"
                            className="sl-qty-btn"
                            onClick={() =>
                              updateQuantity(item.bookId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <strong>{item.quantity}</strong>
                          <button
                            type="button"
                            className="sl-qty-btn"
                            onClick={() =>
                              updateQuantity(item.bookId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="sl-text-btn sl-text-danger"
                          onClick={() => removeFromCart(item.bookId)}
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="sl-field">
                  <label htmlFor="basket-notes">Pickup notes (optional)</label>
                  <textarea
                    id="basket-notes"
                    rows={2}
                    className="sl-textarea"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Picking up today after 2:00 PM lecture"
                    maxLength={300}
                  />
                </div>

                <div className="sl-form-actions">
                  <button
                    type="button"
                    className="sl-btn-outline"
                    onClick={clearCart}
                    disabled={submitting}
                  >
                    Clear basket
                  </button>
                  <button
                    type="submit"
                    className="sl-btn-primary"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Submitting..."
                      : "Submit reservation request"}
                  </button>
                </div>
              </form>
            )}
          </section>

          <section className="sl-card">
            <div className="sl-reviews-header" style={{ marginBottom: "14px" }}>
              <div>
                <h2 style={{ margin: 0 }}>
                  {scope === "all" ? "Librarian Loans Desk" : "My Reservations"}
                </h2>
              </div>

              {isLibrarian && (
                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    className={
                      scope === "all" ? "sl-btn-primary" : "sl-btn-outline"
                    }
                    style={{ height: "34px", padding: "0 12px", fontSize: "0.8rem" }}
                    onClick={() => setScope("all")}
                  >
                    All Desk
                  </button>
                  <button
                    type="button"
                    className={
                      scope === "mine" ? "sl-btn-primary" : "sl-btn-outline"
                    }
                    style={{ height: "34px", padding: "0 12px", fontSize: "0.8rem" }}
                    onClick={() => setScope("mine")}
                  >
                    Mine
                  </button>
                </div>
              )}
            </div>

            {resMessage.text && (
              <p className={`sl-banner sl-banner-${resMessage.type}`} role="status">
                {resMessage.text}
              </p>
            )}

            {loadingRes ? (
              <p className="sl-empty-note">Loading reservations...</p>
            ) : reservations.length === 0 ? (
              <p className="sl-empty-note">No reservations recorded yet.</p>
            ) : (
              <div className="sl-res-list">
                {reservations.map((res) => (
                  <article key={res.id} className="sl-res-card">
                    <div className="sl-res-head">
                      <div>
                        <strong>{res.requesterName}</strong>
                        <span
                          style={{
                            marginLeft: "8px",
                            color: "#6f7c85",
                            fontSize: "0.8rem",
                          }}
                        >
                          {res.requesterRole}
                        </span>
                      </div>
                      <span className={`sl-status-badge sl-status-${res.status}`}>
                        {STATUS_LABELS[res.status] || res.status}
                      </span>
                    </div>

                    <ul className="sl-res-items">
                      {res.items.map((item) => (
                        <li key={item.bookId}>
                          {item.title} × {item.quantity}
                        </li>
                      ))}
                    </ul>

                    {res.notes && (
                      <p className="sl-hint" style={{ marginBottom: "8px" }}>
                        Note: {res.notes}
                      </p>
                    )}

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <span className="sl-review-date">
                        {new Date(res.reservedAt || res.createdAt).toLocaleDateString(
                          "en-US",
                          { year: "numeric", month: "short", day: "numeric" }
                        )}
                      </span>

                      <div style={{ display: "flex", gap: "8px" }}>
                        {res.status === "reserved" && isLibrarian && (
                          <button
                            type="button"
                            className="sl-btn-primary"
                            style={{ height: "34px", padding: "0 12px", fontSize: "0.8rem" }}
                            disabled={actionId === res.id}
                            onClick={() =>
                              runReservationAction(res.id, checkoutReservation)
                            }
                          >
                            Check out
                          </button>
                        )}

                        {res.status === "checked_out" && isLibrarian && (
                          <button
                            type="button"
                            className="sl-btn-primary"
                            style={{ height: "34px", padding: "0 12px", fontSize: "0.8rem" }}
                            disabled={actionId === res.id}
                            onClick={() =>
                              runReservationAction(res.id, returnReservation)
                            }
                          >
                            Record return
                          </button>
                        )}

                        {res.status === "reserved" && (
                          <button
                            type="button"
                            className="sl-btn-outline"
                            style={{ height: "34px", padding: "0 12px", fontSize: "0.8rem" }}
                            disabled={actionId === res.id}
                            onClick={() =>
                              runReservationAction(res.id, cancelReservation)
                            }
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

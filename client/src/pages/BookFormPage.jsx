import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createBook, fetchBookById, updateBook } from "../services/api";
import Navbar from "../components/Navbar";
import CoverUpload from "../components/CoverUpload";
import "../styles/LibraryWorkspace.css";

const CATEGORY_OPTIONS = [
  "Computer Science",
  "Engineering",
  "Mathematics",
  "Literature",
  "History",
  "Natural Sciences",
  "Research & Journals",
  "Business & Economics",
];

const EMPTY_BOOK = {
  title: "",
  author: "",
  isbn: "",
  category: "Computer Science",
  description: "",
  publisher: "",
  publishedYear: "",
  shelfLocation: "",
  resourceType: "physical",
  totalCopies: 1,
  availableCopies: 1,
  digitalUrl: "",
  digitalExcerpt: "",
  coverImage: "",
};

function validateBookForm(values) {
  const errors = {};
  if (values.title.trim().length < 2) {
    errors.title = "Title must be at least 2 characters.";
  }
  if (values.author.trim().length < 2) {
    errors.author = "Author name must be at least 2 characters.";
  }
  if (values.category.trim().length < 2) {
    errors.category = "Select a category.";
  }
  if (values.description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters.";
  }

  const total = Number(values.totalCopies);
  const available = Number(values.availableCopies);
  if (!Number.isInteger(total) || total < 0) {
    errors.totalCopies = "Total copies must be 0 or more.";
  }
  if (!Number.isInteger(available) || available < 0) {
    errors.availableCopies = "Available copies must be 0 or more.";
  } else if (available > total) {
    errors.availableCopies = "Available copies cannot exceed total copies.";
  }

  if (values.publishedYear !== "") {
    const yr = Number(values.publishedYear);
    if (!Number.isInteger(yr) || yr < 1450 || yr > 2100) {
      errors.publishedYear = "Enter a valid year between 1450 and 2100.";
    }
  }

  return errors;
}

export default function BookFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [values, setValues] = useState(EMPTY_BOOK);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!isEditMode) return;
    let active = true;

    async function loadBook() {
      setLoading(true);
      try {
        const res = await fetchBookById(id);
        const b = res.book;
        if (active && b) {
          setValues({
            title: b.title || "",
            author: b.author || "",
            isbn: b.isbn || "",
            category: b.category || "Computer Science",
            description: b.description || "",
            publisher: b.publisher || "",
            publishedYear: b.publishedYear ?? "",
            shelfLocation: b.shelfLocation || "",
            resourceType: b.resourceType || "physical",
            totalCopies: b.totalCopies ?? 1,
            availableCopies: b.availableCopies ?? 1,
            digitalUrl: b.digitalUrl || "",
            digitalExcerpt: b.digitalExcerpt || "",
            coverImage: b.coverImage || "",
          });
        }
      } catch (err) {
        if (active) setSubmitError(err.message || "Could not load book.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBook();
    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  if (user?.role !== "librarian") {
    return (
      <div className="sl-shell">
        <Navbar />
        <main className="sl-container">
          <p className="sl-banner sl-banner-error">
            Only Librarian accounts can add or edit catalog records.
          </p>
          <Link to="/catalog" className="sl-btn-outline">
            Back to catalog
          </Link>
        </main>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (submitError) setSubmitError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateBookForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError("Please fix the highlighted fields.");
      return;
    }

    const payload = {
      ...values,
      totalCopies: Number(values.totalCopies),
      availableCopies: Number(values.availableCopies),
      publishedYear: values.publishedYear === "" ? undefined : Number(values.publishedYear),
    };

    setSubmitting(true);
    setSubmitError("");
    try {
      const res = isEditMode
        ? await updateBook(token, id, payload)
        : await createBook(token, payload);
      navigate(`/books/${res.book.id}`, { replace: true });
    } catch (err) {
      setErrors(err.errors || {});
      setSubmitError(err.message || "Could not save book.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sl-shell">
      <Navbar />

      <main className="sl-container">
        <div className="sl-page-head">
          <div>
            <p className="sl-eyebrow">
              {isEditMode ? "Update item" : "Create item"}
            </p>
            <h1>
              {isEditMode ? (
                <>
                  Edit <em>book record.</em>
                </>
              ) : (
                <>
                  Add a new <em>book.</em>
                </>
              )}
            </h1>
          </div>

          <Link to={isEditMode ? `/books/${id}` : "/catalog"} className="sl-btn-outline">
            Cancel
          </Link>
        </div>

        {loading ? (
          <p className="sl-empty-note">Loading book record...</p>
        ) : (
          <section className="sl-card">
            {submitError && (
              <p className="sl-banner sl-banner-error" role="alert">
                {submitError}
              </p>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="sl-form-grid">
                <div className="sl-field sl-field-full">
                  <label>Book cover image</label>
                  <CoverUpload
                    token={token}
                    value={values.coverImage}
                    onChange={(url) =>
                      setValues((prev) => ({ ...prev, coverImage: url }))
                    }
                  />
                </div>

                <div className="sl-field">
                  <label htmlFor="title">Book title *</label>
                  <input
                    id="title"
                    name="title"
                    className="sl-input"
                    value={values.title}
                    onChange={handleChange}
                    placeholder="e.g. Clean Architecture"
                  />
                  {errors.title && <p className="sl-hint sl-hint-err">{errors.title}</p>}
                </div>

                <div className="sl-field">
                  <label htmlFor="author">Author *</label>
                  <input
                    id="author"
                    name="author"
                    className="sl-input"
                    value={values.author}
                    onChange={handleChange}
                    placeholder="e.g. Robert C. Martin"
                  />
                  {errors.author && <p className="sl-hint sl-hint-err">{errors.author}</p>}
                </div>

                <div className="sl-field">
                  <label htmlFor="category">Category *</label>
                  <select
                    id="category"
                    name="category"
                    className="sl-select"
                    value={values.category}
                    onChange={handleChange}
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="sl-hint sl-hint-err">{errors.category}</p>
                  )}
                </div>

                <div className="sl-field">
                  <label htmlFor="resourceType">Resource format</label>
                  <select
                    id="resourceType"
                    name="resourceType"
                    className="sl-select"
                    value={values.resourceType}
                    onChange={handleChange}
                  >
                    <option value="physical">Physical Book</option>
                    <option value="digital">Digital E-Book Only</option>
                    <option value="both">Physical + Digital</option>
                  </select>
                </div>

                <div className="sl-field">
                  <label htmlFor="isbn">ISBN</label>
                  <input
                    id="isbn"
                    name="isbn"
                    className="sl-input"
                    value={values.isbn}
                    onChange={handleChange}
                    placeholder="978-0-13-449416-6"
                  />
                </div>

                <div className="sl-field">
                  <label htmlFor="shelfLocation">Shelf location / E-Lib code</label>
                  <input
                    id="shelfLocation"
                    name="shelfLocation"
                    className="sl-input"
                    value={values.shelfLocation}
                    onChange={handleChange}
                    placeholder="e.g. CS-A12"
                  />
                </div>

                <div className="sl-field">
                  <label htmlFor="publisher">Publisher</label>
                  <input
                    id="publisher"
                    name="publisher"
                    className="sl-input"
                    value={values.publisher}
                    onChange={handleChange}
                    placeholder="Academic Press"
                  />
                </div>

                <div className="sl-field">
                  <label htmlFor="publishedYear">Published year</label>
                  <input
                    id="publishedYear"
                    name="publishedYear"
                    type="number"
                    className="sl-input"
                    value={values.publishedYear}
                    onChange={handleChange}
                    placeholder="2024"
                  />
                  {errors.publishedYear && (
                    <p className="sl-hint sl-hint-err">{errors.publishedYear}</p>
                  )}
                </div>

                <div className="sl-field">
                  <label htmlFor="totalCopies">Total physical copies</label>
                  <input
                    id="totalCopies"
                    name="totalCopies"
                    type="number"
                    min="0"
                    className="sl-input"
                    value={values.totalCopies}
                    onChange={handleChange}
                  />
                  {errors.totalCopies && (
                    <p className="sl-hint sl-hint-err">{errors.totalCopies}</p>
                  )}
                </div>

                <div className="sl-field">
                  <label htmlFor="availableCopies">Available physical copies</label>
                  <input
                    id="availableCopies"
                    name="availableCopies"
                    type="number"
                    min="0"
                    className="sl-input"
                    value={values.availableCopies}
                    onChange={handleChange}
                  />
                  {errors.availableCopies && (
                    <p className="sl-hint sl-hint-err">{errors.availableCopies}</p>
                  )}
                </div>

                <div className="sl-field sl-field-full">
                  <label htmlFor="description">Description *</label>
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    className="sl-textarea"
                    value={values.description}
                    onChange={handleChange}
                    placeholder="Summarize the book scope, course relevance, and key chapters..."
                  />
                  {errors.description && (
                    <p className="sl-hint sl-hint-err">{errors.description}</p>
                  )}
                </div>

                {(values.resourceType === "digital" ||
                  values.resourceType === "both") && (
                  <>
                    <div className="sl-field sl-field-full">
                      <label htmlFor="digitalUrl">Approved e-book URL (optional)</label>
                      <input
                        id="digitalUrl"
                        name="digitalUrl"
                        className="sl-input"
                        value={values.digitalUrl}
                        onChange={handleChange}
                        placeholder="https://..."
                      />
                    </div>

                    <div className="sl-field sl-field-full">
                      <label htmlFor="digitalExcerpt">
                        Approved online reading excerpt
                      </label>
                      <textarea
                        id="digitalExcerpt"
                        name="digitalExcerpt"
                        rows={3}
                        className="sl-textarea"
                        value={values.digitalExcerpt}
                        onChange={handleChange}
                        placeholder="Paste an approved digital summary or chapter excerpt for online readers..."
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="sl-form-actions" style={{ marginTop: "20px" }}>
                <button
                  type="submit"
                  className="sl-btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : isEditMode
                    ? "Save book changes"
                    : "Create book"}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

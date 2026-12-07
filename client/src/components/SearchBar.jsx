import { Icon } from "./LibraryArtwork";

export default function SearchBar({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  categories,
  resourceType,
  onResourceTypeChange,
  availableOnly,
  onAvailableOnlyChange,
  onReset,
}) {
  const hasFilters =
    query.trim() !== "" ||
    category !== "all" ||
    resourceType !== "all" ||
    availableOnly;

  return (
    <section className="sl-search-panel" aria-label="Search and filter books">
      <div className="sl-search-row">
        <div className="sl-search-input-wrap">
          <Icon name="search" className="sl-input-icon" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by title, author, ISBN, or topic..."
            aria-label="Search catalog"
          />
        </div>

        <select
          className="sl-filter-select"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="sl-filter-select"
          value={resourceType}
          onChange={(e) => onResourceTypeChange(e.target.value)}
          aria-label="Filter by resource type"
        >
          <option value="all">All formats</option>
          <option value="physical">Physical books</option>
          <option value="digital">Digital e-books</option>
          <option value="both">Print + Digital</option>
        </select>
      </div>

      <div className="sl-search-bottom">
        <label className="sl-checkbox-label">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => onAvailableOnlyChange(e.target.checked)}
          />
          Only show available copies / online e-books
        </label>

        {hasFilters && (
          <button type="button" className="sl-clear-filters" onClick={onReset}>
            Reset filters
          </button>
        )}
      </div>
    </section>
  );
}

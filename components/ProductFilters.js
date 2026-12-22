'use client';

export default function ProductFilters({ filters, onChange, onSubmit, onReset, loading = false }) {
  return (
    <form className="toolbar" onSubmit={onSubmit}>
      <div className="field field-wide">
        <label htmlFor="product-search">Search</label>
        <input
          id="product-search"
          className="input"
          value={filters.search}
          onChange={(event) => onChange('search', event.target.value)}
          placeholder="Name, SKU, description or category"
        />
      </div>

      <div className="field">
        <label htmlFor="product-category">Category</label>
        <input
          id="product-category"
          className="input"
          value={filters.category}
          onChange={(event) => onChange('category', event.target.value)}
          placeholder="Electronics"
        />
      </div>

      <div className="field">
        <label htmlFor="product-status">Status</label>
        <select
          id="product-status"
          className="select"
          value={filters.status}
          onChange={(event) => onChange('status', event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="discontinued">Discontinued</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="product-min-price">Min price</label>
        <input
          id="product-min-price"
          className="input"
          type="number"
          min="0"
          step="0.01"
          value={filters.minPrice}
          onChange={(event) => onChange('minPrice', event.target.value)}
          placeholder="0"
        />
      </div>

      <div className="field">
        <label htmlFor="product-max-price">Max price</label>
        <input
          id="product-max-price"
          className="input"
          type="number"
          min="0"
          step="0.01"
          value={filters.maxPrice}
          onChange={(event) => onChange('maxPrice', event.target.value)}
          placeholder="1000"
        />
      </div>

      <div className="field">
        <label htmlFor="product-sort">Sort</label>
        <select
          id="product-sort"
          className="select"
          value={filters.sort}
          onChange={(event) => onChange('sort', event.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="name">Name</option>
          <option value="price_asc">Price low to high</option>
          <option value="price_desc">Price high to low</option>
          <option value="quantity_asc">Quantity low to high</option>
          <option value="quantity_desc">Quantity high to low</option>
        </select>
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        Apply
      </button>
      <button type="button" className="btn btn-ghost" onClick={onReset} disabled={loading}>
        Reset
      </button>
    </form>
  );
}

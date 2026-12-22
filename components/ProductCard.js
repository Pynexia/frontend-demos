'use client';

import Link from 'next/link';

const STATUS_CLASS = {
  active: 'badge-success',
  inactive: 'badge-warning',
  discontinued: 'badge-danger',
};

function formatDate(value) {
  if (!value) return 'Unknown';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function ProductCard({ product, onStatusChange, onDelete, busy = false }) {
  return (
    <article className="product-card">
      <div className="product-card-header">
        <div>
          <h3 className="product-name">
            <Link href={`/crud/${product.id}`}>{product.name}</Link>
          </h3>
          <div className="product-meta">
            <span className="product-sku">{product.sku}</span>
            <span className="badge badge-neutral">{product.category}</span>
            <span className={`badge ${STATUS_CLASS[product.status] || 'badge-neutral'}`}>{product.status}</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="product-price">${product.price}</div>
          <div className="muted" style={{ fontSize: '0.78rem' }}>
            {product.quantity} in stock
          </div>
        </div>
      </div>

      {product.description ? <p className="product-desc">{product.description}</p> : null}

      <div className="product-meta">
        <span className="muted">Updated: {formatDate(product.updatedAt)}</span>
      </div>

      <div className="task-status-row">
        <label className="sr-only" htmlFor={`product-status-${product.id}`}>
          Product status
        </label>
        <select
          id={`product-status-${product.id}`}
          className="select"
          value={product.status}
          onChange={(event) => onStatusChange(product.id, event.target.value)}
          disabled={busy}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="discontinued">Discontinued</option>
        </select>
      </div>

      <div className="product-actions">
        <Link href={`/crud/${product.id}`} className="btn btn-ghost btn-sm">
          Details
        </Link>
        <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(product.id)} disabled={busy}>
          Delete
        </button>
      </div>
    </article>
  );
}

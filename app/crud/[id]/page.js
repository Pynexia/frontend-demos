'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import { useToast } from '@/components/ToastProvider';
import { crudApi } from '@/lib/clientApi';

const STATUS_CLASS = {
  active: 'badge-success',
  inactive: 'badge-warning',
  discontinued: 'badge-danger',
};

function formatDate(value) {
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { pushToast } = useToast();
  const id = params?.id;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    setLoading(true);
    setError('');

    crudApi
      .get(id)
      .then((response) => {
        if (active) setProduct(response.data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load this product.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleReplace = async (payload) => {
    setSaving(true);
    try {
      const response = await crudApi.replace(id, payload);
      setProduct(response.data);
      pushToast('Product updated with PUT.', 'success');
    } catch (requestError) {
      pushToast(requestError.message || 'Could not update the product.', 'error');
      throw requestError;
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (status) => {
    setBusy(true);
    try {
      const response = await crudApi.update(id, { status });
      setProduct(response.data);
      pushToast('Product status updated with PATCH.', 'success');
    } catch (requestError) {
      pushToast(requestError.message || 'Could not update the status.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this product permanently?')) return;
    setBusy(true);
    try {
      await crudApi.remove(id);
      pushToast('Product deleted.', 'success');
      router.push('/crud');
    } catch (requestError) {
      pushToast(requestError.message || 'Could not delete the product.', 'error');
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="empty-state">
        <span className="loading">
          <span className="spinner" aria-hidden="true" />
          Loading product...
        </span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <>
        <div className="alert alert-error">{error || 'Product not found.'}</div>
        <div style={{ marginTop: 16 }}>
          <Link href="/crud" className="btn btn-ghost">
            Back to products
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="section-head">
        <div>
          <p className="eyebrow">Product detail</p>
          <h1 className="section-title">{product.name}</h1>
          <p className="section-subtitle">Inspect, replace and change the status of this product.</p>
        </div>
        <Link href="/crud" className="btn btn-ghost btn-sm">
          Back to products
        </Link>
      </div>

      <div className="grid grid-2">
        <section className="panel">
          <div className="panel-head">
            <h2>Overview</h2>
            <span className={`badge ${STATUS_CLASS[product.status] || 'badge-neutral'}`}>{product.status}</span>
          </div>
          <div className="panel-body">
            {product.description ? (
              <p className="product-desc">{product.description}</p>
            ) : (
              <p className="muted">No description.</p>
            )}

            <dl className="profile-card" style={{ marginTop: 18 }}>
              <div className="profile-row">
                <dt>SKU</dt>
                <dd className="code">{product.sku}</dd>
              </div>
              <div className="profile-row">
                <dt>Category</dt>
                <dd>{product.category}</dd>
              </div>
              <div className="profile-row">
                <dt>Price</dt>
                <dd className="product-price">${product.price}</dd>
              </div>
              <div className="profile-row">
                <dt>Quantity</dt>
                <dd>{product.quantity}</dd>
              </div>
              <div className="profile-row">
                <dt>Created</dt>
                <dd>{formatDate(product.createdAt)}</dd>
              </div>
              <div className="profile-row">
                <dt>Updated</dt>
                <dd>{formatDate(product.updatedAt)}</dd>
              </div>
              <div className="profile-row">
                <dt>Product id</dt>
                <dd className="code">{product.id}</dd>
              </div>
            </dl>

            <div className="task-status-row">
              <label className="sr-only" htmlFor="detail-product-status">
                Product status
              </label>
              <select
                id="detail-product-status"
                className="select"
                value={product.status}
                onChange={(event) => handleStatusChange(event.target.value)}
                disabled={busy}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="discontinued">Discontinued</option>
              </select>
              <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete} disabled={busy}>
                Delete product
              </button>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Replace product</h2>
          </div>
          <div className="panel-body">
            <ProductForm initial={product} onSubmit={handleReplace} busy={saving} submitLabel="Save with PUT" />
          </div>
        </section>
      </div>
    </>
  );
}

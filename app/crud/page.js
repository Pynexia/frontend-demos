'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import ProductFilters from '@/components/ProductFilters';
import ProductForm from '@/components/ProductForm';
import StatCard from '@/components/StatCard';
import { useToast } from '@/components/ToastProvider';
import { crudApi } from '@/lib/clientApi';

const DEFAULT_FILTERS = {
  search: '',
  category: '',
  status: '',
  minPrice: '',
  maxPrice: '',
  sort: 'newest',
};

const PAGE_SIZE = 8;

export default function CrudPage() {
  const { pushToast } = useToast();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: PAGE_SIZE, pages: 0 });
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, discontinued: 0 });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    crudApi
      .list({ ...appliedFilters, page, limit: PAGE_SIZE })
      .then((response) => {
        if (!active) return;
        const nextProducts = Array.isArray(response?.data) ? response.data : [];
        const nextMeta = response?.meta || { total: 0, page: 1, limit: PAGE_SIZE, pages: 0 };
        setProducts(nextProducts);
        setMeta(nextMeta);
        if (nextMeta.pages > 0 && page > nextMeta.pages) {
          setPage(nextMeta.pages);
        }
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message || 'Could not load products.');
        setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appliedFilters, page, reloadKey]);

  useEffect(() => {
    let active = true;

    Promise.all([
      crudApi.list({ status: 'active', limit: 1 }),
      crudApi.list({ status: 'inactive', limit: 1 }),
      crudApi.list({ status: 'discontinued', limit: 1 }),
    ])
      .then(([activeProducts, inactive, discontinued]) => {
        if (!active) return;
        const nextStats = {
          active: activeProducts?.meta?.total || 0,
          inactive: inactive?.meta?.total || 0,
          discontinued: discontinued?.meta?.total || 0,
        };
        setStats({ ...nextStats, total: nextStats.active + nextStats.inactive + nextStats.discontinued });
      })
      .catch(() => {
        if (active) setStats({ total: 0, active: 0, inactive: 0, discontinued: 0 });
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleFilterChange = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }));
  };

  const handleFilterSubmit = (event) => {
    event.preventDefault();
    setPage(1);
    setAppliedFilters({ ...filters });
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const handleCreate = async (payload) => {
    setCreating(true);
    try {
      await crudApi.create(payload);
      pushToast('Product created.', 'success');
      refresh();
    } catch (requestError) {
      pushToast(requestError.message || 'Could not create the product.', 'error');
      throw requestError;
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    setBusyId(id);
    try {
      await crudApi.update(id, { status });
      pushToast('Product status updated.', 'success');
      refresh();
    } catch (requestError) {
      pushToast(requestError.message || 'Could not update the status.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    setBusyId(id);
    try {
      await crudApi.remove(id);
      pushToast('Product deleted.', 'success');
      refresh();
    } catch (requestError) {
      pushToast(requestError.message || 'Could not delete the product.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="section-head">
        <div>
          <p className="eyebrow">Task 3</p>
          <h1 className="section-title">Product Inventory</h1>
          <p className="section-subtitle">Express, Sequelize and PostgreSQL CRUD with filtering, sorting and pagination.</p>
        </div>
        <Link href="/" className="btn btn-ghost btn-sm">
          Back to overview
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Total" value={stats.total} hint="All products" />
        <StatCard label="Active" value={stats.active} hint="Available" />
        <StatCard label="Inactive" value={stats.inactive} hint="Paused" />
        <StatCard label="Discontinued" value={stats.discontinued} hint="Retired" />
      </div>

      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-head">
          <h2>Create a product</h2>
        </div>
        <div className="panel-body">
          <ProductForm onSubmit={handleCreate} busy={creating} />
        </div>
      </section>

      <ProductFilters
        filters={filters}
        onChange={handleFilterChange}
        onSubmit={handleFilterSubmit}
        onReset={handleReset}
        loading={loading}
      />

      <div className="section-head" style={{ marginTop: 22 }}>
        <div>
          <h2 className="section-title">Products</h2>
          <p className="section-subtitle">
            {meta.total} matching product{meta.total === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      {loading ? (
        <div className="empty-state">
          <span className="loading">
            <span className="spinner" aria-hidden="true" />
            Loading products...
          </span>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <strong>No products found</strong>
          Create a product or adjust the filters.
        </div>
      ) : (
        <div className="list-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              busy={busyId === product.id}
            />
          ))}
        </div>
      )}

      {meta.pages > 1 ? (
        <div className="pagination">
          <span className="page-info">
            Page {meta.page} of {meta.pages}
          </span>
          <div className="task-actions" style={{ marginTop: 0 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPage((current) => current - 1)} disabled={page <= 1 || loading}>
              Previous
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPage((current) => current + 1)} disabled={page >= meta.pages || loading}>
              Next
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

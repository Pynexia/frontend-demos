'use client';

import { useEffect, useId, useState } from 'react';

export default function ProductForm({ initial = null, onSubmit, onCancel, busy = false, submitLabel }) {
  const formId = useId();
  const [name, setName] = useState(initial?.name || '');
  const [sku, setSku] = useState(initial?.sku || '');
  const [category, setCategory] = useState(initial?.category || '');
  const [price, setPrice] = useState(initial?.price !== undefined ? String(initial.price) : '');
  const [quantity, setQuantity] = useState(initial?.quantity !== undefined ? String(initial.quantity) : '0');
  const [status, setStatus] = useState(initial?.status || 'active');
  const [description, setDescription] = useState(initial?.description || '');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(initial?.name || '');
    setSku(initial?.sku || '');
    setCategory(initial?.category || '');
    setPrice(initial?.price !== undefined ? String(initial.price) : '');
    setQuantity(initial?.quantity !== undefined ? String(initial.quantity) : '0');
    setStatus(initial?.status || 'active');
    setDescription(initial?.description || '');
    setError('');
  }, [initial]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const numericPrice = Number(price);
    const numericQuantity = Number(quantity);

    if (!name.trim() || !sku.trim() || !category.trim()) {
      setError('Name, SKU and category are required.');
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError('Price must be a non-negative number.');
      return;
    }

    if (!Number.isInteger(numericQuantity) || numericQuantity < 0) {
      setError('Quantity must be a non-negative integer.');
      return;
    }

    const payload = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      description: description.trim() || null,
      category: category.trim(),
      price: numericPrice,
      quantity: numericQuantity,
      status,
    };

    try {
      await onSubmit(payload);
      if (!initial) {
        setName('');
        setSku('');
        setCategory('');
        setPrice('');
        setQuantity('0');
        setStatus('active');
        setDescription('');
      }
    } catch (submitError) {
      const details = Array.isArray(submitError.errors)
        ? submitError.errors.map((item) => item.message).join(' ')
        : '';
      setError(details || submitError.message || 'Could not save the product.');
    }
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="form-grid form-grid-2">
        <div className="field">
          <label htmlFor={`${formId}-name`}>Name</label>
          <input
            id={`${formId}-name`}
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Mechanical Keyboard"
            maxLength={120}
            required
            disabled={busy}
          />
        </div>

        <div className="field">
          <label htmlFor={`${formId}-sku`}>SKU</label>
          <input
            id={`${formId}-sku`}
            className="input"
            value={sku}
            onChange={(event) => setSku(event.target.value)}
            placeholder="KB-001"
            maxLength={32}
            required
            disabled={busy}
          />
          <span className="input-hint">3-32 characters. Letters, numbers, dots, underscores and hyphens.</span>
        </div>
      </div>

      <div className="form-grid form-grid-3">
        <div className="field">
          <label htmlFor={`${formId}-category`}>Category</label>
          <input
            id={`${formId}-category`}
            className="input"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder="Electronics"
            maxLength={60}
            required
            disabled={busy}
          />
        </div>

        <div className="field">
          <label htmlFor={`${formId}-price`}>Price</label>
          <input
            id={`${formId}-price`}
            className="input"
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="79.99"
            required
            disabled={busy}
          />
        </div>

        <div className="field">
          <label htmlFor={`${formId}-quantity`}>Quantity</label>
          <input
            id={`${formId}-quantity`}
            className="input"
            type="number"
            min="0"
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            required
            disabled={busy}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${formId}-status`}>Status</label>
        <select
          id={`${formId}-status`}
          className="select"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          disabled={busy}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="discontinued">Discontinued</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor={`${formId}-description`}>Description</label>
        <textarea
          id={`${formId}-description`}
          className="textarea"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Optional product description"
          maxLength={2000}
          disabled={busy}
        />
      </div>

      <div className="task-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : submitLabel || (initial ? 'Save changes' : 'Create product')}
        </button>
        {onCancel ? (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}

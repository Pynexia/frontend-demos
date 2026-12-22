'use client';

import { useEffect, useId, useState } from 'react';

function toLocalInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function TaskForm({ initial = null, onSubmit, onCancel, busy = false, submitLabel }) {
  const formId = useId();
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [priority, setPriority] = useState(initial?.priority || 'medium');
  const [dueDate, setDueDate] = useState(toLocalInput(initial?.dueDate));
  const [error, setError] = useState('');

  useEffect(() => {
    setTitle(initial?.title || '');
    setDescription(initial?.description || '');
    setPriority(initial?.priority || 'medium');
    setDueDate(toLocalInput(initial?.dueDate));
    setError('');
  }, [initial]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    };

    try {
      await onSubmit(payload);
      if (!initial) {
        setTitle('');
        setDescription('');
        setPriority('medium');
        setDueDate('');
      }
    } catch (submitError) {
      const details = Array.isArray(submitError.errors)
        ? submitError.errors.map((item) => item.message).join(' ')
        : '';
      setError(details || submitError.message || 'Could not save the task.');
    }
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="field">
        <label htmlFor={`${formId}-title`}>Title</label>
        <input
          id={`${formId}-title`}
          className="input"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Finish the API integration"
          maxLength={120}
          required
          disabled={busy}
        />
      </div>

      <div className="field">
        <label htmlFor={`${formId}-description`}>Description</label>
        <textarea
          id={`${formId}-description`}
          className="textarea"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Optional details about the task"
          maxLength={1000}
          disabled={busy}
        />
      </div>

      <div className="form-grid form-grid-2">
        <div className="field">
          <label htmlFor={`${formId}-priority`}>Priority</label>
          <select
            id={`${formId}-priority`}
            className="select"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            disabled={busy}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor={`${formId}-due`}>Due date</label>
          <input
            id={`${formId}-due`}
            className="input"
            type="datetime-local"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            disabled={busy}
          />
        </div>
      </div>

      <div className="task-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving...' : submitLabel || (initial ? 'Save changes' : 'Create task')}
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

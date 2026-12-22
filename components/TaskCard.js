'use client';

import Link from 'next/link';

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
};

const STATUS_CLASS = {
  pending: 'badge-neutral',
  in_progress: 'badge-info',
  completed: 'badge-success',
};

const PRIORITY_CLASS = {
  low: 'badge-info',
  medium: 'badge-warning',
  high: 'badge-danger',
};

function formatDate(value) {
  if (!value) return 'No due date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function TaskCard({ task, onStatusChange, onComplete, onDelete, busy = false }) {
  const isCompleted = task.status === 'completed';

  return (
    <article className={isCompleted ? 'task-card task-card-completed' : 'task-card'}>
      <div className="task-card-header">
        <div>
          <h3 className="task-title">
            <Link href={`/todo/${task.id}`}>{task.title}</Link>
          </h3>
          {task.description ? <p className="task-desc">{task.description}</p> : null}
        </div>
        <span className={`badge ${PRIORITY_CLASS[task.priority] || 'badge-neutral'}`}>
          {task.priority} priority
        </span>
      </div>

      <div className="task-meta">
        <span className={`badge ${STATUS_CLASS[task.status] || 'badge-neutral'}`}>
          {STATUS_LABELS[task.status] || task.status}
        </span>
        <span className="muted">Due: {formatDate(task.dueDate)}</span>
      </div>

      <div className="task-status-row">
        <label className="sr-only" htmlFor={`status-${task.id}`}>
          Task status
        </label>
        <select
          id={`status-${task.id}`}
          className="select"
          value={task.status}
          onChange={(event) => onStatusChange(task.id, event.target.value)}
          disabled={busy}
        >
          <option value="pending">Pending</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>

        {!isCompleted ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onComplete(task.id)} disabled={busy}>
            Mark complete
          </button>
        ) : null}
      </div>

      <div className="task-actions">
        <Link href={`/todo/${task.id}`} className="btn btn-ghost btn-sm">
          Details
        </Link>
        <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(task.id)} disabled={busy}>
          Delete
        </button>
      </div>
    </article>
  );
}

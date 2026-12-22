'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import TaskForm from '@/components/TaskForm';
import { useToast } from '@/components/ToastProvider';
import { todoApi } from '@/lib/clientApi';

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
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { pushToast } = useToast();
  const id = params?.id;
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    setLoading(true);
    setError('');

    todoApi
      .get(id)
      .then((response) => {
        if (active) setTask(response.data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load this task.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSaving(true);
    try {
      const response = await todoApi.update(id, payload);
      setTask(response.data);
      pushToast('Task updated.', 'success');
    } catch (requestError) {
      pushToast(requestError.message || 'Could not update the task.', 'error');
      throw requestError;
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (status) => {
    setBusy(true);
    try {
      const response = await todoApi.updateStatus(id, status);
      setTask(response.data);
      pushToast('Task status updated.', 'success');
    } catch (requestError) {
      pushToast(requestError.message || 'Could not update the status.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleComplete = async () => {
    setBusy(true);
    try {
      const response = await todoApi.complete(id);
      setTask(response.data);
      pushToast('Task marked complete.', 'success');
    } catch (requestError) {
      pushToast(requestError.message || 'Could not complete the task.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task permanently?')) return;
    setBusy(true);
    try {
      await todoApi.remove(id);
      pushToast('Task deleted.', 'success');
      router.push('/todo');
    } catch (requestError) {
      pushToast(requestError.message || 'Could not delete the task.', 'error');
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="empty-state">
        <span className="loading">
          <span className="spinner" aria-hidden="true" />
          Loading task...
        </span>
      </div>
    );
  }

  if (error || !task) {
    return (
      <>
        <div className="alert alert-error">{error || 'Task not found.'}</div>
        <div style={{ marginTop: 16 }}>
          <Link href="/todo" className="btn btn-ghost">
            Back to tasks
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="section-head">
        <div>
          <p className="eyebrow">Task detail</p>
          <h1 className="section-title">{task.title}</h1>
          <p className="section-subtitle">Inspect, edit and change the status of this task.</p>
        </div>
        <Link href="/todo" className="btn btn-ghost btn-sm">
          Back to tasks
        </Link>
      </div>

      <div className="grid grid-2">
        <section className="panel">
          <div className="panel-head">
            <h2>Overview</h2>
            <span className={`badge ${STATUS_CLASS[task.status] || 'badge-neutral'}`}>
              {STATUS_LABELS[task.status] || task.status}
            </span>
          </div>
          <div className="panel-body">
            {task.description ? <p className="task-desc">{task.description}</p> : <p className="muted">No description.</p>}

            <dl className="profile-card" style={{ marginTop: 18 }}>
              <div className="profile-row">
                <dt>Priority</dt>
                <dd>
                  <span className={`badge ${PRIORITY_CLASS[task.priority] || 'badge-neutral'}`}>{task.priority}</span>
                </dd>
              </div>
              <div className="profile-row">
                <dt>Due date</dt>
                <dd>{formatDate(task.dueDate)}</dd>
              </div>
              <div className="profile-row">
                <dt>Created</dt>
                <dd>{formatDate(task.createdAt)}</dd>
              </div>
              <div className="profile-row">
                <dt>Updated</dt>
                <dd>{formatDate(task.updatedAt)}</dd>
              </div>
              <div className="profile-row">
                <dt>Completed</dt>
                <dd>{formatDate(task.completedAt)}</dd>
              </div>
            </dl>

            <div className="task-status-row">
              <label className="sr-only" htmlFor="detail-status">
                Task status
              </label>
              <select
                id="detail-status"
                className="select"
                value={task.status}
                onChange={(event) => handleStatusChange(event.target.value)}
                disabled={busy}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
              {task.status !== 'completed' ? (
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleComplete} disabled={busy}>
                  Mark complete
                </button>
              ) : null}
              <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete} disabled={busy}>
                Delete task
              </button>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Edit task</h2>
          </div>
          <div className="panel-body">
            <TaskForm initial={task} onSubmit={handleUpdate} busy={saving} submitLabel="Save changes" />
          </div>
        </section>
      </div>
    </>
  );
}

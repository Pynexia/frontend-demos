'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import TaskCard from '@/components/TaskCard';
import TaskFilters from '@/components/TaskFilters';
import TaskForm from '@/components/TaskForm';
import StatCard from '@/components/StatCard';
import { useToast } from '@/components/ToastProvider';
import { todoApi } from '@/lib/clientApi';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  sort: 'newest',
};

const PAGE_SIZE = 8;

export default function TodoPage() {
  const { pushToast } = useToast();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: PAGE_SIZE, pages: 0 });
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, completed: 0 });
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

    todoApi
      .list({ ...appliedFilters, page, limit: PAGE_SIZE })
      .then((response) => {
        if (!active) return;
        const nextTasks = Array.isArray(response?.data) ? response.data : [];
        const nextMeta = response?.meta || { total: 0, page: 1, limit: PAGE_SIZE, pages: 0 };
        setTasks(nextTasks);
        setMeta(nextMeta);
        if (nextMeta.pages > 0 && page > nextMeta.pages) {
          setPage(nextMeta.pages);
        }
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message || 'Could not load tasks.');
        setTasks([]);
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
      todoApi.list({ status: 'pending', limit: 1 }),
      todoApi.list({ status: 'in_progress', limit: 1 }),
      todoApi.list({ status: 'completed', limit: 1 }),
    ])
      .then(([pending, inProgress, completed]) => {
        if (!active) return;
        const nextStats = {
          pending: pending?.meta?.total || 0,
          in_progress: inProgress?.meta?.total || 0,
          completed: completed?.meta?.total || 0,
        };
        setStats({ ...nextStats, total: nextStats.pending + nextStats.in_progress + nextStats.completed });
      })
      .catch(() => {
        if (active) setStats({ total: 0, pending: 0, in_progress: 0, completed: 0 });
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
      await todoApi.create(payload);
      pushToast('Task created.', 'success');
      refresh();
    } catch (requestError) {
      pushToast(requestError.message || 'Could not create the task.', 'error');
      throw requestError;
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    setBusyId(id);
    try {
      await todoApi.updateStatus(id, status);
      pushToast('Task status updated.', 'success');
      refresh();
    } catch (requestError) {
      pushToast(requestError.message || 'Could not update the status.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleComplete = async (id) => {
    setBusyId(id);
    try {
      await todoApi.complete(id);
      pushToast('Task marked complete.', 'success');
      refresh();
    } catch (requestError) {
      pushToast(requestError.message || 'Could not complete the task.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task permanently?')) return;
    setBusyId(id);
    try {
      await todoApi.remove(id);
      pushToast('Task deleted.', 'success');
      refresh();
    } catch (requestError) {
      pushToast(requestError.message || 'Could not delete the task.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="section-head">
        <div>
          <p className="eyebrow">Task 1</p>
          <h1 className="section-title">To-Do List</h1>
          <p className="section-subtitle">Express, Mongoose and MongoDB CRUD with filtering, search and status workflow.</p>
        </div>
        <Link href="/" className="btn btn-ghost btn-sm">
          Back to overview
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Total" value={stats.total} hint="All tasks" />
        <StatCard label="Pending" value={stats.pending} hint="Not started" />
        <StatCard label="In progress" value={stats.in_progress} hint="Being worked on" />
        <StatCard label="Completed" value={stats.completed} hint="Finished" />
      </div>

      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-head">
          <h2>Create a task</h2>
        </div>
        <div className="panel-body">
          <TaskForm onSubmit={handleCreate} busy={creating} />
        </div>
      </section>

      <TaskFilters
        filters={filters}
        onChange={handleFilterChange}
        onSubmit={handleFilterSubmit}
        onReset={handleReset}
        loading={loading}
      />

      <div className="section-head" style={{ marginTop: 22 }}>
        <div>
          <h2 className="section-title">Tasks</h2>
          <p className="section-subtitle">
            {meta.total} matching task{meta.total === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      {loading ? (
        <div className="empty-state">
          <span className="loading">
            <span className="spinner" aria-hidden="true" />
            Loading tasks...
          </span>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <strong>No tasks found</strong>
          Create a task or adjust the filters.
        </div>
      ) : (
        <div className="list-grid">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusChange={handleStatusChange}
              onComplete={handleComplete}
              onDelete={handleDelete}
              busy={busyId === task.id}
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

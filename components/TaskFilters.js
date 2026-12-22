'use client';

export default function TaskFilters({ filters, onChange, onSubmit, onReset, loading = false }) {
  return (
    <form className="toolbar" onSubmit={onSubmit}>
      <div className="field field-wide">
        <label htmlFor="task-search">Search</label>
        <input
          id="task-search"
          className="input"
          value={filters.search}
          onChange={(event) => onChange('search', event.target.value)}
          placeholder="Search title or description"
        />
      </div>

      <div className="field">
        <label htmlFor="task-status">Status</label>
        <select
          id="task-status"
          className="select"
          value={filters.status}
          onChange={(event) => onChange('status', event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="task-priority">Priority</label>
        <select
          id="task-priority"
          className="select"
          value={filters.priority}
          onChange={(event) => onChange('priority', event.target.value)}
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="task-sort">Sort</label>
        <select
          id="task-sort"
          className="select"
          value={filters.sort}
          onChange={(event) => onChange('sort', event.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="dueDate">Due date</option>
          <option value="title">Title</option>
          <option value="priority">Priority</option>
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

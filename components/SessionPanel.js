'use client';

import { useEffect, useState } from 'react';

function formatDate(value) {
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function formatRemaining(seconds) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

export default function SessionPanel({
  user,
  expiresAt,
  activity,
  onRefresh,
  onMe,
  onLogout,
  onLogoutAll,
}) {
  const [now, setNow] = useState(() => Date.now());
  const [busyAction, setBusyAction] = useState('');

  useEffect(() => {
    if (!expiresAt) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const remaining = expiresAt ? Math.max(0, Math.floor((expiresAt - now) / 1000)) : null;
  const meterWidth = remaining === null ? 0 : Math.min(100, Math.max(0, (remaining / 900) * 100));

  const runAction = async (name, action) => {
    setBusyAction(name);
    try {
      await action();
    } finally {
      setBusyAction('');
    }
  };

  return (
    <div className="grid">
      <section className="auth-card">
        <div className="section-head" style={{ marginBottom: 14 }}>
          <div>
            <p className="eyebrow">Protected session</p>
            <h2>Welcome, {user.name}</h2>
          </div>
          <span className="badge badge-success">Signed in</span>
        </div>

        <dl className="profile-card">
          <div className="profile-row">
            <dt>Name</dt>
            <dd>{user.name}</dd>
          </div>
          <div className="profile-row">
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div className="profile-row">
            <dt>Role</dt>
            <dd>
              <span className="badge badge-info">{user.role}</span>
            </dd>
          </div>
          <div className="profile-row">
            <dt>Active</dt>
            <dd>{user.isActive ? 'Yes' : 'No'}</dd>
          </div>
          <div className="profile-row">
            <dt>Last login</dt>
            <dd>{formatDate(user.lastLoginAt)}</dd>
          </div>
          <div className="profile-row">
            <dt>Created</dt>
            <dd>{formatDate(user.createdAt)}</dd>
          </div>
          <div className="profile-row">
            <dt>User id</dt>
            <dd className="code">{user.id}</dd>
          </div>
        </dl>

        <div className="token-meter">
          <div className="profile-row" style={{ borderBottom: 0, paddingBottom: 0 }}>
            <dt>Access token</dt>
            <dd>
              {remaining === null
                ? 'Hidden in HttpOnly cookie'
                : remaining > 0
                  ? `Expires in ${formatRemaining(remaining)}`
                  : 'Expired, refresh required'}
            </dd>
          </div>
          <div className="meter" aria-hidden="true">
            <div className="meter-bar" style={{ width: `${meterWidth}%` }} />
          </div>
          <span className="input-hint">The token is never readable by browser JavaScript.</span>
        </div>

        <div className="task-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => runAction('me', onMe)}
            disabled={Boolean(busyAction)}
          >
            {busyAction === 'me' ? 'Calling...' : 'Call /users/me'}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => runAction('refresh', onRefresh)}
            disabled={Boolean(busyAction)}
          >
            {busyAction === 'refresh' ? 'Refreshing...' : 'Refresh session'}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => runAction('logout', onLogout)}
            disabled={Boolean(busyAction)}
          >
            {busyAction === 'logout' ? 'Signing out...' : 'Sign out'}
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => runAction('logoutAll', onLogoutAll)}
            disabled={Boolean(busyAction)}
          >
            {busyAction === 'logoutAll' ? 'Revoking...' : 'Sign out everywhere'}
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Session activity</h2>
          <span className="badge badge-neutral">{activity.length} event{activity.length === 1 ? '' : 's'}</span>
        </div>
        <div className="panel-body">
          {activity.length === 0 ? (
            <p className="muted">No session activity recorded yet.</p>
          ) : (
            <div className="list-grid">
              {activity.slice(0, 8).map((event) => (
                <div key={event.id} className="profile-row" style={{ padding: '8px 0' }}>
                  <dt>{event.time}</dt>
                  <dd>
                    <span className={`badge ${event.type === 'error' ? 'badge-danger' : 'badge-success'}`}>
                      {event.message}
                    </span>
                  </dd>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

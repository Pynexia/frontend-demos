'use client';

import { useState } from 'react';
import Link from 'next/link';
import LoginForm from '@/components/LoginForm';
import RegisterForm from '@/components/RegisterForm';
import SessionPanel from '@/components/SessionPanel';
import SecurityNotes from '@/components/SecurityNotes';
import { useToast } from '@/components/ToastProvider';
import { useAuth } from '@/lib/authContext';

export default function LoginPage() {
  const { user, loading, expiresAt, login, register, logout, logoutAll, refreshSession, refreshUser } = useAuth();
  const { pushToast } = useToast();
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [activity, setActivity] = useState([]);

  const addEvent = (message, type = 'success') => {
    setActivity((current) => [
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        time: new Date().toLocaleTimeString(),
        message,
        type,
      },
      ...current,
    ]);
  };

  const handleLogin = async (credentials) => {
    setBusy(true);
    try {
      await login(credentials);
      addEvent('Signed in', 'success');
      pushToast('Signed in securely.', 'success');
    } catch (error) {
      addEvent(error.message || 'Sign in failed', 'error');
      pushToast(error.message || 'Sign in failed.', 'error');
      throw error;
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (payload) => {
    setBusy(true);
    try {
      await register(payload);
      addEvent('Account created and signed in', 'success');
      pushToast('Account created.', 'success');
    } catch (error) {
      addEvent(error.message || 'Registration failed', 'error');
      pushToast(error.message || 'Registration failed.', 'error');
      throw error;
    } finally {
      setBusy(false);
    }
  };

  const handleRefresh = async () => {
    setBusy(true);
    try {
      await refreshSession();
      addEvent('Session refreshed with rotated tokens', 'success');
      pushToast('Session refreshed.', 'success');
    } catch (error) {
      addEvent(error.message || 'Refresh failed', 'error');
      pushToast(error.message || 'Refresh failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleMe = async () => {
    setBusy(true);
    try {
      const currentUser = await refreshUser();
      if (currentUser) {
        addEvent('Protected /users/me returned the profile', 'success');
        pushToast('Protected route succeeded.', 'success');
      } else {
        addEvent('Protected route rejected; session cleared', 'error');
        pushToast('Protected route rejected.', 'error');
      }
    } catch (error) {
      addEvent(error.message || 'Protected route failed', 'error');
      pushToast(error.message || 'Protected route failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await logout();
      addEvent('Signed out and current session revoked', 'success');
      pushToast('Signed out.', 'success');
    } catch (error) {
      addEvent(error.message || 'Sign out failed', 'error');
      pushToast(error.message || 'Sign out failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleLogoutAll = async () => {
    setBusy(true);
    try {
      await logoutAll();
      addEvent('All sessions revoked and access tokens invalidated', 'success');
      pushToast('All sessions revoked.', 'success');
    } catch (error) {
      addEvent(error.message || 'Logout-all failed', 'error');
      pushToast(error.message || 'Logout-all failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="empty-state">
        <span className="loading">
          <span className="spinner" aria-hidden="true" />
          Checking session...
        </span>
      </div>
    );
  }

  return (
    <>
      <div className="section-head">
        <div>
          <p className="eyebrow">Task 2</p>
          <h1 className="section-title">Secure Login</h1>
          <p className="section-subtitle">RS256 JWT, bcrypt, rotating refresh sessions, CSRF binding and HttpOnly cookies.</p>
        </div>
        <Link href="/" className="btn btn-ghost btn-sm">
          Back to overview
        </Link>
      </div>

      {user ? (
        <div className="auth-layout">
          <SessionPanel
            user={user}
            expiresAt={expiresAt}
            activity={activity}
            onRefresh={handleRefresh}
            onMe={handleMe}
            onLogout={handleLogout}
            onLogoutAll={handleLogoutAll}
          />
          <SecurityNotes />
        </div>
      ) : (
        <div className="auth-layout">
          <section className="auth-card">
            <h2>Access the protected demo</h2>
            <p>Create an account or sign in. The refresh cookie is HttpOnly and SameSite=Strict.</p>

            <div className="tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={mode === 'login' ? 'tab tab-active' : 'tab'}
                onClick={() => setMode('login')}
                disabled={busy}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={mode === 'register' ? 'tab tab-active' : 'tab'}
                onClick={() => setMode('register')}
                disabled={busy}
              >
                Create account
              </button>
            </div>

            {mode === 'login' ? (
              <LoginForm onSubmit={handleLogin} busy={busy} />
            ) : (
              <RegisterForm onSubmit={handleRegister} busy={busy} />
            )}

            <div className="alert alert-info" style={{ marginTop: 16 }}>
              No tokens are written to localStorage or sessionStorage. The server proxy stores them in HttpOnly,
              SameSite=Strict cookies and attaches the bearer token and CSRF header on your behalf.
            </div>
          </section>

          <SecurityNotes />
        </div>
      )}
    </>
  );
}

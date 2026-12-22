'use client';

import { useState } from 'react';

export default function RegisterForm({ onSubmit, busy = false }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      await onSubmit({ name: name.trim(), email: email.trim(), password });
    } catch (submitError) {
      const details = Array.isArray(submitError.errors)
        ? submitError.errors.map((item) => item.message).join(' ')
        : '';
      setError(details || submitError.message || 'Could not create the account.');
    }
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="field">
        <label htmlFor="register-name">Name</label>
        <input
          id="register-name"
          className="input"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Sadoune Fadjr"
          minLength={2}
          maxLength={100}
          required
          disabled={busy}
        />
      </div>

      <div className="field">
        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          className="input"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          disabled={busy}
        />
      </div>

      <div className="field">
        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          className="input"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="At least 12 characters"
          minLength={12}
          required
          disabled={busy}
        />
        <span className="input-hint">Use uppercase, lowercase, a number and a symbol. Maximum 72 UTF-8 bytes.</span>
      </div>

      <div className="field">
        <label htmlFor="register-confirm">Confirm password</label>
        <input
          id="register-confirm"
          className="input"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="Repeat the password"
          minLength={12}
          required
          disabled={busy}
        />
      </div>

      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
        {busy ? 'Creating account...' : 'Create account'}
      </button>
    </form>
  );
}

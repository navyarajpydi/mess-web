import { useState } from 'react';
import { coreApi } from '../api/coreApi';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ onToast }) {
  const { persistSession } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('resident');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data =
        mode === 'login'
          ? await coreApi.login({ email, password })
          : await coreApi.signup({ name, email, password, role });
      persistSession(data);
      onToast(mode === 'login' ? `Welcome back, ${data.user.name}` : 'Account created!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(type) {
    setMode('login');
    setError('');
    setEmail(type === 'staff' ? 'staff@messmate.demo' : 'resident@messmate.demo');
    setPassword('demo1234');
  }

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div>
          <div className="brand" style={{ color: '#f6f3ec' }}>
            <span className="brand-mark" style={{ background: '#f6f3ec', color: '#1b4332' }}>
              M
            </span>
            <span className="brand-text">MessMate</span>
          </div>

          <h1>Cook for who is actually eating tonight.</h1>
          <p className="auth-hero-copy">
            Hostel and PG residents skip meals before cutoff to earn automatic monthly credits.
            Kitchens get an exact live headcount, and extra skipped plates never go to waste.
          </p>

          <div className="hero-points">
            <div className="hero-point">
              <strong>One-tap skip &amp; credit ledger</strong>
              <span>Skip before cutoff, get instant credit, undo anytime before lock.</span>
            </div>
            <div className="hero-point">
              <strong>Live kitchen headcount</strong>
              <span>Staff see exact plates to prepare plus resident skip notes in real time.</span>
            </div>
            <div className="hero-point">
              <strong>Zero double-claims</strong>
              <span>Atomic extra-plate pool so hungry roommates can safely claim spares.</span>
            </div>
          </div>
        </div>

        <p style={{ fontSize: 13, color: 'rgba(246, 243, 236, 0.55)', marginTop: 32 }}>
          Built with MERN microservices &bull; Core API + Ledger API + React
        </p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2>{mode === 'login' ? 'Sign in to MessMate' : 'Create your account'}</h2>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Manage your hostel meals, credits, or kitchen headcount.'
              : 'Pick your role to join a PG or run a mess kitchen.'}
          </p>

          <div className="segmented" style={{ marginTop: 18, width: '100%' }}>
            <button
              id="tab-login"
              type="button"
              style={{ flex: 1 }}
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign in
            </button>
            <button
              id="tab-signup"
              type="button"
              style={{ flex: 1 }}
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => {
                setMode('signup');
                setError('');
              }}
            >
              Sign up
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="alert alert-error">{error}</div>}

            {mode === 'signup' && (
              <>
                <div className="field">
                  <label htmlFor="auth-name">Full name</label>
                  <input
                    id="auth-name"
                    className="input"
                    type="text"
                    required
                    placeholder="e.g. Aarav Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>I am joining as</label>
                  <div className="role-toggle">
                    <button
                      id="role-resident"
                      type="button"
                      className={`role-option ${role === 'resident' ? 'selected' : ''}`}
                      onClick={() => setRole('resident')}
                    >
                      Resident
                    </button>
                    <button
                      id="role-staff"
                      type="button"
                      className={`role-option ${role === 'staff' ? 'selected' : ''}`}
                      onClick={() => setRole('staff')}
                    >
                      Kitchen Staff
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                className="input"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                className="input"
                type="password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              id="auth-submit-btn"
              className="btn btn-primary btn-full"
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="demo-box">
            <div className="demo-box-label">Quick demo accounts (after running seed)</div>
            <div className="demo-buttons">
              <button
                id="demo-resident-btn"
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('resident')}
              >
                Fill Resident
              </button>
              <button
                id="demo-staff-btn"
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('staff')}
              >
                Fill Kitchen Staff
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useState } from 'react';
import { coreApi } from '../api/coreApi';
import { useAuth } from '../context/AuthContext';

export default function HostelOnboarding({ onToast }) {
  const { user, token, persistSession } = useAuth();
  const [joinCode, setJoinCode] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [breakfastRate, setBreakfastRate] = useState(45);
  const [lunchRate, setLunchRate] = useState(75);
  const [dinnerRate, setDinnerRate] = useState(75);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleJoin(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await coreApi.joinHostel(joinCode, token);
      persistSession(data);
      onToast(`Joined ${data.hostel.name}!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await coreApi.createHostel(
        {
          name,
          address,
          defaultMealRates: {
            breakfast: Number(breakfastRate),
            lunch: Number(lunchRate),
            dinner: Number(dinnerRate),
          },
        },
        token
      );
      persistSession(data);
      onToast(`Created ${data.hostel.name} — share code ${data.hostel.joinCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="onboarding-wrap">
        {user.role === 'staff' ? (
          <>
            <h1>Set up your hostel mess</h1>
            <p className="page-subtitle">
              Create your PG or hostel to get a shareable join code for residents.
            </p>
            <form className="auth-form" onSubmit={handleCreate}>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="field">
                <label htmlFor="hostel-name">Hostel / PG Name</label>
                <input
                  id="hostel-name"
                  className="input"
                  required
                  placeholder="e.g. Greenview Residency"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="hostel-address">Address (optional)</label>
                <input
                  id="hostel-address"
                  className="input"
                  placeholder="Area, City"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="rate-breakfast">Breakfast (₹)</label>
                  <input
                    id="rate-breakfast"
                    className="input"
                    type="number"
                    min="0"
                    value={breakfastRate}
                    onChange={(e) => setBreakfastRate(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="rate-lunch">Lunch (₹)</label>
                  <input
                    id="rate-lunch"
                    className="input"
                    type="number"
                    min="0"
                    value={lunchRate}
                    onChange={(e) => setLunchRate(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="rate-dinner">Dinner (₹)</label>
                <input
                  id="rate-dinner"
                  className="input"
                  type="number"
                  min="0"
                  value={dinnerRate}
                  onChange={(e) => setDinnerRate(e.target.value)}
                />
              </div>
              <button
                id="create-hostel-btn"
                className="btn btn-primary btn-full"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Creating...' : 'Create hostel mess'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1>Join your hostel mess</h1>
            <p className="page-subtitle">
              Enter the join code shared by your PG or hostel kitchen. For demo data, use{' '}
              <strong style={{ fontFamily: 'var(--font-mono)' }}>GREEN-101</strong>.
            </p>
            <form className="auth-form" onSubmit={handleJoin}>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="field">
                <label htmlFor="join-code-input">Hostel Join Code</label>
                <input
                  id="join-code-input"
                  className="input"
                  required
                  placeholder="e.g. GREEN-101"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                />
              </div>
              <button
                id="join-hostel-btn"
                className="btn btn-primary btn-full"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Joining...' : 'Join hostel'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { coreApi } from '../api/coreApi';
import { ledgerApi } from '../api/ledgerApi';
import { useAuth } from '../context/AuthContext';
import {
  formatNiceDate,
  getCurrentMonth,
  getLocalDate,
  toDatetimeLocalValue,
} from '../utils/date';
import LedgerView from './LedgerView';

const MEAL_LABELS = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
};

export default function StaffDashboard({ onToast }) {
  const { hostel, token } = useAuth();
  const [dayOffset, setDayOffset] = useState(0);
  const [tab, setTab] = useState('headcount');
  const [meals, setMeals] = useState([]);
  const [headcount, setHeadcount] = useState(null);
  const [wasteStats, setWasteStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingMeal, setEditingMeal] = useState(null);
  const [saving, setSaving] = useState(false);

  const activeDate = getLocalDate(dayOffset);
  const activeMonth = getCurrentMonth();

  const loadData = useCallback(async () => {
    try {
      const [menuRes, headRes, statsRes] = await Promise.all([
        coreApi.getMenus(activeDate, token),
        ledgerApi.getHeadcount(activeDate, token),
        ledgerApi.getWasteSaved(activeMonth, token),
      ]);
      setMeals(menuRes.meals);
      setHeadcount(headRes);
      setWasteStats(statsRes);
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [activeDate, activeMonth, token, onToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openEditor(meal) {
    setEditingMeal({
      date: activeDate,
      mealType: meal.mealType,
      title: meal.title,
      items: meal.items.join(', '),
      mealRate: meal.mealRate,
      cutoffAt: toDatetimeLocalValue(meal.cutoffAt),
    });
  }

  async function saveMenu(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await coreApi.saveMenu(
        {
          date: editingMeal.date,
          mealType: editingMeal.mealType,
          title: editingMeal.title,
          items: editingMeal.items,
          mealRate: Number(editingMeal.mealRate),
          cutoffAt: new Date(editingMeal.cutoffAt).toISOString(),
        },
        token
      );
      onToast(`${MEAL_LABELS[editingMeal.mealType]} menu updated!`);
      setEditingMeal(null);
      await loadData();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(hostel.joinCode);
      onToast(`Copied join code ${hostel.joinCode}`);
    } catch {
      onToast(`Join code: ${hostel.joinCode}`);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Kitchen Control Board</h1>
          <p className="page-subtitle">
            {formatNiceDate(activeDate)} &bull; Live headcounts update as residents skip or claim
            plates.
          </p>
        </div>

        <div className="segmented" role="group" aria-label="Select kitchen day">
          <button
            id="staff-today-btn"
            className={dayOffset === 0 ? 'active' : ''}
            onClick={() => setDayOffset(0)}
          >
            Today
          </button>
          <button
            id="staff-tomorrow-btn"
            className={dayOffset === 1 ? 'active' : ''}
            onClick={() => setDayOffset(1)}
          >
            Tomorrow
          </button>
        </div>
      </div>

      <div className="join-banner">
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
            RESIDENT JOIN CODE
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            Share this code so residents can link to {hostel.name}.
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="join-code">{hostel.joinCode}</span>
          <button id="copy-code-btn" className="btn btn-outline btn-sm" onClick={copyCode}>
            Copy
          </button>
        </div>
      </div>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Active Residents</div>
          <div className="stat-value">{headcount?.totalResidents ?? '—'}</div>
          <div className="stat-meta">Registered under this hostel</div>
        </div>
        <div className="stat-card sage">
          <div className="stat-label">Plates Saved This Month</div>
          <div className="stat-value">{wasteStats?.totalPlatesSaved ?? '—'}</div>
          <div className="stat-meta">{wasteStats?.estimatedKgSaved ?? 0} kg food waste avoided</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Estimated Money Saved</div>
          <div className="stat-value">
            {wasteStats ? `₹${wasteStats.estimatedMoneySaved}` : '—'}
          </div>
          <div className="stat-meta">Net credits for {activeMonth}</div>
        </div>
      </section>

      <nav className="tab-bar" aria-label="Staff sections">
        <button
          id="staff-tab-headcount"
          className={`tab-btn ${tab === 'headcount' ? 'active' : ''}`}
          onClick={() => setTab('headcount')}
        >
          Live Headcount &amp; Menus
        </button>
        <button
          id="staff-tab-impact"
          className={`tab-btn ${tab === 'impact' ? 'active' : ''}`}
          onClick={() => setTab('impact')}
        >
          Waste Savings Chart
        </button>
      </nav>

      {loading ? (
        <div className="empty-state">Loading kitchen headcount...</div>
      ) : tab === 'headcount' ? (
        <section className="meals-grid">
          {headcount?.meals.map((hc) => {
            const menu = meals.find((m) => m.mealType === hc.mealType);
            return (
              <article className="meal-card" key={hc.mealType}>
                <div className="meal-top">
                  <div>
                    <div className="meal-kicker">{MEAL_LABELS[hc.mealType]}</div>
                    <h3 className="meal-title">{menu?.title || MEAL_LABELS[hc.mealType]}</h3>
                  </div>
                  <button
                    id={`edit-menu-${hc.mealType}`}
                    className="btn btn-outline btn-sm"
                    onClick={() => menu && openEditor(menu)}
                  >
                    Edit menu
                  </button>
                </div>

                <div>
                  <div className="headcount-number">{hc.expectedPlates}</div>
                  <div className="headcount-caption">expected plates to cook</div>
                </div>

                <div className="headcount-breakdown">
                  <div>
                    <strong>{hc.skipped}</strong>
                    <span>Skipped</span>
                  </div>
                  <div>
                    <strong>{hc.claimed}</strong>
                    <span>Extra Claimed</span>
                  </div>
                  <div>
                    <strong>{hc.extraAvailable}</strong>
                    <span>Unclaimed</span>
                  </div>
                </div>

                {menu && (
                  <ul className="menu-list">
                    {menu.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}

                {hc.skippedUsers.length > 0 && (
                  <div>
                    <div className="demo-box-label" style={{ marginBottom: 4 }}>
                      Skipped by
                    </div>
                    <div className="chip-list">
                      {hc.skippedUsers.map((u, i) => (
                        <span className="user-chip" key={i} title={u.note || 'No note'}>
                          {u.userName}
                          {u.note ? ` · ${u.note}` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {hc.claimedUsers.length > 0 && (
                  <div>
                    <div className="demo-box-label" style={{ marginBottom: 4 }}>
                      Extra claimed by
                    </div>
                    <div className="chip-list">
                      {hc.claimedUsers.map((u, i) => (
                        <span className="user-chip claimed" key={i}>
                          {u.userName}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      ) : (
        <LedgerView credits={null} wasteStats={wasteStats} />
      )}

      {editingMeal && (
        <div className="modal-backdrop" onClick={() => setEditingMeal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit {MEAL_LABELS[editingMeal.mealType]}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditingMeal(null)}>
                Close
              </button>
            </div>
            <form className="auth-form" style={{ marginTop: 0 }} onSubmit={saveMenu}>
              <div className="field">
                <label htmlFor="edit-title">Meal Title</label>
                <input
                  id="edit-title"
                  className="input"
                  required
                  value={editingMeal.title}
                  onChange={(e) => setEditingMeal({ ...editingMeal, title: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="edit-items">Menu Items (comma-separated)</label>
                <textarea
                  id="edit-items"
                  className="input"
                  rows={3}
                  required
                  value={editingMeal.items}
                  onChange={(e) => setEditingMeal({ ...editingMeal, items: e.target.value })}
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="edit-rate">Meal Rate (₹)</label>
                  <input
                    id="edit-rate"
                    className="input"
                    type="number"
                    min="0"
                    required
                    value={editingMeal.mealRate}
                    onChange={(e) => setEditingMeal({ ...editingMeal, mealRate: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="edit-cutoff">Cutoff Time</label>
                  <input
                    id="edit-cutoff"
                    className="input"
                    type="datetime-local"
                    required
                    value={editingMeal.cutoffAt}
                    onChange={(e) => setEditingMeal({ ...editingMeal, cutoffAt: e.target.value })}
                  />
                </div>
              </div>
              <button
                id="save-menu-btn"
                className="btn btn-primary btn-full"
                type="submit"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save meal menu'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { coreApi } from '../api/coreApi';
import { ledgerApi } from '../api/ledgerApi';
import { useAuth } from '../context/AuthContext';
import { formatNiceDate, getCurrentMonth, getLocalDate } from '../utils/date';
import MealCard from './MealCard';
import LedgerView from './LedgerView';

export default function ResidentDashboard({ onToast }) {
  const { user, token } = useAuth();
  const [dayOffset, setDayOffset] = useState(0);
  const [tab, setTab] = useState('meals');
  const [meals, setMeals] = useState([]);
  const [myStatus, setMyStatus] = useState({ actions: {}, extraAvailable: {} });
  const [credits, setCredits] = useState(null);
  const [wasteStats, setWasteStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyMeal, setBusyMeal] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  const activeDate = getLocalDate(dayOffset);
  const activeMonth = getCurrentMonth();

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [menuRes, statusRes, creditsRes, statsRes] = await Promise.all([
        coreApi.getMenus(activeDate, token),
        ledgerApi.getMyStatus(activeDate, token),
        ledgerApi.getMyCredits(activeMonth, token),
        ledgerApi.getWasteSaved(activeMonth, token),
      ]);
      setMeals(menuRes.meals);
      setMyStatus(statusRes);
      setCredits(creditsRes);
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

  async function handleSkip(mealType, note) {
    setBusyMeal(mealType);
    try {
      const res = await ledgerApi.skipMeal({ date: activeDate, mealType, note }, token);
      onToast(res.message);
      await loadData();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBusyMeal('');
    }
  }

  async function handleUnskip(mealType) {
    setBusyMeal(mealType);
    try {
      const res = await ledgerApi.unskipMeal({ date: activeDate, mealType }, token);
      onToast(res.message);
      await loadData();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBusyMeal('');
    }
  }

  async function handleClaim(mealType) {
    setBusyMeal(mealType);
    try {
      const res = await ledgerApi.claimExtra({ date: activeDate, mealType }, token);
      onToast(res.message);
      await loadData();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setBusyMeal('');
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Hey, {user.name.split(' ')[0]}</h1>
          <p className="page-subtitle">
            {formatNiceDate(activeDate)} &bull; Skip before cutoff to save food &amp; earn meal
            credits.
          </p>
        </div>

        <div className="segmented" role="group" aria-label="Select meal day">
          <button
            id="day-today-btn"
            className={dayOffset === 0 ? 'active' : ''}
            onClick={() => setDayOffset(0)}
          >
            Today
          </button>
          <button
            id="day-tomorrow-btn"
            className={dayOffset === 1 ? 'active' : ''}
            onClick={() => setDayOffset(1)}
          >
            Tomorrow
          </button>
        </div>
      </div>

      <section className="stats-grid">
        <div className="stat-card sage">
          <div className="stat-label">Monthly Credit Balance</div>
          <div className="stat-value">
            {credits ? `${credits.netBalance >= 0 ? '' : '-'}₹${Math.abs(credits.netBalance)}` : '—'}
          </div>
          <div className="stat-meta">{activeMonth} net adjustment</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Meals You Skipped</div>
          <div className="stat-value">{credits?.totalSkips ?? '—'}</div>
          <div className="stat-meta">{credits?.totalClaims ?? 0} extra plates claimed</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Hostel Food Saved</div>
          <div className="stat-value">{wasteStats ? `${wasteStats.estimatedKgSaved} kg` : '—'}</div>
          <div className="stat-meta">{wasteStats?.totalPlatesSaved ?? 0} plates avoided this month</div>
        </div>
      </section>

      <nav className="tab-bar" aria-label="Resident sections">
        <button
          id="resident-tab-meals"
          className={`tab-btn ${tab === 'meals' ? 'active' : ''}`}
          onClick={() => setTab('meals')}
        >
          Meals &amp; Extra Pool
        </button>
        <button
          id="resident-tab-ledger"
          className={`tab-btn ${tab === 'ledger' ? 'active' : ''}`}
          onClick={() => setTab('ledger')}
        >
          Credit Ledger &amp; Impact
        </button>
      </nav>

      {loading ? (
        <div className="empty-state">Loading meals...</div>
      ) : tab === 'meals' ? (
        <section className="meals-grid">
          {meals.map((meal) => (
            <MealCard
              key={`${activeDate}-${meal.mealType}`}
              meal={meal}
              action={myStatus.actions[meal.mealType]}
              extraAvailable={myStatus.extraAvailable[meal.mealType] || 0}
              nowMs={nowMs}
              busy={busyMeal === meal.mealType}
              onSkip={handleSkip}
              onUnskip={handleUnskip}
              onClaim={handleClaim}
            />
          ))}
        </section>
      ) : (
        <LedgerView credits={credits} wasteStats={wasteStats} />
      )}
    </div>
  );
}

import { useState } from 'react';
import { formatCountdown } from '../utils/date';

const MEAL_LABELS = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
};

export default function MealCard({
  meal,
  action,
  extraAvailable,
  nowMs,
  busy,
  onSkip,
  onUnskip,
  onClaim,
}) {
  const [note, setNote] = useState('');
  const countdown = formatCountdown(meal.cutoffAt, nowMs);
  const status = action?.status || null;

  const cardClass =
    status === 'SKIPPED'
      ? 'meal-card is-skipped'
      : status === 'CLAIMED'
      ? 'meal-card is-claimed'
      : 'meal-card';

  return (
    <article className={cardClass} id={`meal-card-${meal.mealType}`}>
      <div className="meal-top">
        <div>
          <div className="meal-kicker">{MEAL_LABELS[meal.mealType]}</div>
          <h3 className="meal-title">{meal.title}</h3>
        </div>
        <span className="rate-chip">₹{meal.mealRate}</span>
      </div>

      <ul className="menu-list">
        {meal.items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>

      <div className="meal-meta-row">
        <span className={`countdown ${countdown.closed ? 'closed' : ''}`}>{countdown.label}</span>

        {status === 'SKIPPED' && (
          <span className="status-badge skipped">Skipped (+₹{action.creditAmount})</span>
        )}
        {status === 'CLAIMED' && <span className="status-badge claimed">Extra plate claimed</span>}
        {!status && extraAvailable > 0 && (
          <span className="status-badge extra">{extraAvailable} extra free</span>
        )}
        {!status && extraAvailable === 0 && (
          <span className="status-badge eating">Eating as usual</span>
        )}
      </div>

      <div className="meal-actions">
        {status === 'SKIPPED' ? (
          <>
            {action.note && (
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Note: {action.note}</p>
            )}
            <button
              id={`unskip-${meal.mealType}-btn`}
              className="btn btn-outline btn-full"
              disabled={busy || countdown.closed}
              onClick={() => onUnskip(meal.mealType)}
            >
              {countdown.closed ? 'Locked after cutoff' : 'Undo skip (I will eat)'}
            </button>
          </>
        ) : status === 'CLAIMED' ? (
          <button className="btn btn-primary btn-full" disabled>
            Extra plate reserved for you
          </button>
        ) : (
          <>
            {!countdown.closed && (
              <input
                id={`note-${meal.mealType}`}
                className="input input-sm"
                placeholder="Optional note (e.g. Out for lab)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
            <button
              id={`skip-${meal.mealType}-btn`}
              className="btn btn-accent btn-full"
              disabled={busy || countdown.closed}
              onClick={() => {
                onSkip(meal.mealType, note);
                setNote('');
              }}
            >
              {countdown.closed ? 'Cutoff passed' : `Skip meal (+₹${meal.mealRate})`}
            </button>
            {extraAvailable > 0 && (
              <button
                id={`claim-${meal.mealType}-btn`}
                className="btn btn-primary btn-full"
                disabled={busy}
                onClick={() => onClaim(meal.mealType)}
              >
                Claim extra plate ({extraAvailable} left)
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}

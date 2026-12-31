export default function LedgerView({ credits, wasteStats }) {
  const maxPlates = Math.max(1, ...(wasteStats?.daily || []).map((d) => d.platesSaved));

  return (
    <div>
      {wasteStats?.daily?.length > 0 && (
        <section className="panel">
          <h3>Hostel Food Saved ({wasteStats.month})</h3>
          <div className="bar-chart" aria-label="Daily plates saved bar chart">
            {wasteStats.daily.map((d) => (
              <div className="bar-col" key={d.date}>
                <span className="bar-val">{d.platesSaved}</span>
                <div
                  className="bar-fill"
                  style={{ height: `${Math.max(8, (d.platesSaved / maxPlates) * 100)}%` }}
                  title={`${d.date}: ${d.platesSaved} plates (${d.foodSavedKg} kg)`}
                />
                <span className="bar-date">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {credits && (
        <section className="panel">
          <h3>Your Credit History ({credits.month})</h3>
          {credits.entries.length === 0 ? (
            <div className="empty-state">
              No meal skips or extra claims yet this month. Skip a meal before cutoff to earn
              automatic credit!
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Meal</th>
                    <th>Event</th>
                    <th>Description</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {credits.entries.map((entry) => (
                    <tr key={entry._id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>
                        {entry.date}
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{entry.mealType}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            entry.amount >= 0 ? 'claimed' : 'skipped'
                          }`}
                        >
                          {entry.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{entry.description}</td>
                      <td
                        style={{ textAlign: 'right' }}
                        className={entry.amount >= 0 ? 'amount-pos' : 'amount-neg'}
                      >
                        {entry.amount >= 0 ? `+₹${entry.amount}` : `-₹${Math.abs(entry.amount)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

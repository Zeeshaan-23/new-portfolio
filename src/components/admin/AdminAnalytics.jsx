import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';

function Stat({ label, value }) {
  return (
    <div className="admin-stat">
      <p className="admin-stat-value">{value}</p>
      <p className="admin-stat-label">{label}</p>
    </div>
  );
}

function Bars({ title, rows, limit = 8 }) {
  const top = rows.slice(0, limit);
  const max = Math.max(1, ...top.map((row) => row.count));

  return (
    <section className="admin-card">
      <h2 className="admin-card-title">{title}</h2>
      {top.length === 0 ? (
        <p className="admin-muted">No data yet.</p>
      ) : (
        <ul className="admin-bars">
          {top.map((row) => (
            <li key={row.name} className="admin-bar-row">
              <span className="admin-bar-name" title={row.name}>
                {row.name}
              </span>
              <span className="admin-bar-track" aria-hidden="true">
                <span
                  className="admin-bar-fill"
                  style={{ width: `${Math.max(4, Math.round((row.count / max) * 100))}%` }}
                />
              </span>
              <span className="admin-bar-count">{row.count}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function shortReferrer(referrer) {
  if (!referrer) return 'direct';
  try {
    return new URL(referrer).hostname;
  } catch {
    return referrer;
  }
}

export default function AdminAnalytics() {
  const stats = useQuery(api.visits.stats);

  if (stats === undefined) {
    return <p className="admin-muted">Loading analytics...</p>;
  }

  return (
    <div className="admin-stack">
      <div className="admin-stats">
        <Stat label="total views" value={stats.total} />
        <Stat label="last 7 days" value={stats.last7} />
        <Stat label="last 24 hours" value={stats.last24h} />
      </div>

      <p className="admin-note">
        Anonymous data only: page, country, city, referrer, browser, and device. No IP addresses
        and no cookies are stored.
        {stats.capped ? ' Totals cover the latest 5,000 views.' : ''}
      </p>

      <div className="admin-grid two">
        <Bars title="Pages" rows={stats.pages} />
        <Bars title="Countries" rows={stats.countries} />
        <Bars title="Cities" rows={stats.cities} />
        <Bars title="Referrers" rows={stats.referrers} />
        <Bars title="Browsers" rows={stats.browsers} />
        <Bars title="Devices" rows={stats.devices} />
      </div>

      <section className="admin-card">
        <h2 className="admin-card-title">Recent visits</h2>
        {stats.recent.length === 0 ? (
          <p className="admin-muted">
            No visits recorded yet. Open the site in another tab to test.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>time</th>
                  <th>page</th>
                  <th>place</th>
                  <th>referrer</th>
                  <th>browser / device</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.map((visit, index) => (
                  <tr key={`${visit.createdAt}-${index}`}>
                    <td>{new Date(visit.createdAt).toLocaleString()}</td>
                    <td>{visit.path}</td>
                    <td>{[visit.city, visit.country].filter(Boolean).join(', ') || 'unknown'}</td>
                    <td>{shortReferrer(visit.referrer)}</td>
                    <td>
                      {[visit.browser, visit.device].filter(Boolean).join(' · ') || 'unknown'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

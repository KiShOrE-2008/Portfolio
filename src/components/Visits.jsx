import { useVisits } from '../visits.js';

// Shows nothing until there is a real number, so a database problem never shows on the page.
export default function Visits() {
  const visits = useVisits();
  if (!visits?.total) return null;
  const since = visits.since
    && new Date(visits.since).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

  return (
    <div className="visits mono">
      <p aria-hidden="true">$ wc -l visits.log</p>
      <p>
        <strong>{visits.total.toLocaleString('en-IN')}</strong> {visits.total === 1 ? 'visit' : 'visits'}
        {since && ` since ${since}`}
      </p>
    </div>
  );
}

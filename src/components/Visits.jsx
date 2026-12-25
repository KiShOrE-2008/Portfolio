import { useEffect, useState } from 'react';

const KEY = 'visit-day';

// Each browser counts once a day, so a refresh only reads the total. If the browser won't let us
// remember the day, the visit isn't counted: better a little low than one per refresh.
async function loadVisits() {
  const today = new Date().toISOString().slice(0, 10);
  let fresh = false;
  try {
    fresh = localStorage.getItem(KEY) !== today;
    if (fresh) localStorage.setItem(KEY, today);
  } catch {
    fresh = false;
  }
  const res = await fetch('/api/visits', { method: fresh ? 'POST' : 'GET' }).catch(() => null);
  const data = res?.ok && res.headers.get('content-type')?.includes('json') ? await res.json() : null;
  if (!data && fresh) localStorage.removeItem(KEY); // It wasn't counted, so try again next time.
  return data;
}

// Shows nothing until there is a real number, so a database problem never shows on the page.
export default function Visits() {
  const [visits, setVisits] = useState(null);

  useEffect(() => {
    loadVisits().then(setVisits).catch(() => {});
  }, []);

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

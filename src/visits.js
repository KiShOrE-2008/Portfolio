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

// The hero and the footer both show the total, so they share one request per page load.
let request;

export function useVisits() {
  const [visits, setVisits] = useState(null);

  useEffect(() => {
    request ??= loadVisits().catch(() => null);
    request.then(setVisits);
  }, []);

  return visits;
}

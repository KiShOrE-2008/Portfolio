// Shared by the Vercel function (api/stats.js) and the build-time snapshot.
// Files starting with _ inside api/ are not deployed as routes.

const GITHUB_USER = 'KiShOrE-2008';
const LEETCODE_USER = 'Kishore2008';

const LEETCODE_QUERY = `query ($user: String!) {
  matchedUser(username: $user) { submitStatsGlobal { acSubmissionNum { difficulty count } } }
  userContestRanking(username: $user) { rating attendedContestsCount topPercentage }
}`;

const getJson = async (url, init) => {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${url} responded ${res.status}`);
  return res.json();
};

async function leetcode() {
  const { data } = await getJson('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0' },
    body: JSON.stringify({ query: LEETCODE_QUERY, variables: { user: LEETCODE_USER } }),
  });
  const counts = Object.fromEntries(data.matchedUser.submitStatsGlobal.acSubmissionNum.map((d) => [d.difficulty, d.count]));
  const contest = data.userContestRanking;
  return {
    solved: counts.All,
    easy: counts.Easy,
    medium: counts.Medium,
    hard: counts.Hard,
    rating: contest ? Math.round(contest.rating) : null,
    contests: contest?.attendedContestsCount ?? null,
    topPercent: contest?.topPercentage ?? null,
  };
}

async function github() {
  const [user, activity] = await Promise.all([
    getJson(`https://api.github.com/users/${GITHUB_USER}`, { headers: { 'User-Agent': 'kishore-kv-portfolio' } }),
    getJson(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`),
  ]);
  return {
    repos: user.public_repos,
    total: activity.total.lastYear,
    days: activity.contributions.map(({ date, count, level }) => ({ date, count, level })),
  };
}

// Each source can fail alone; the page fills gaps from the snapshot in public/stats.json.
export async function getStats() {
  const [lc, gh] = await Promise.allSettled([leetcode(), github()]);
  return {
    leetcode: lc.status === 'fulfilled' ? lc.value : null,
    github: gh.status === 'fulfilled' ? gh.value : null,
    updatedAt: new Date().toISOString(),
  };
}

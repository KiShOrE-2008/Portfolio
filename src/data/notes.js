// Newest first. Each `tag` adds a filter button automatically, so a new `CTF` note creates a CTF filter.

export const notes = [
  {
    id: 'radio-map',
    date: 'Nov 2026',
    tag: 'Radio',
    title: 'A first map of what’s on the air',
    summary: 'The bands on this site’s wave, and why it’s drawn to scale.',
    body: [
      'Before building anything with radio, I wanted a map. FM broadcast sits at 88–108 MHz, aircraft voice just above it, small devices around 433 MHz and mobile networks near 900 MHz. Aircraft positions (ADS-B) are at 1090 MHz, GPS L1 at 1575.42 MHz, and Wi-Fi and Bluetooth around 2.4 GHz.',
      'Wavelength in metres is roughly 300 divided by the frequency in MHz, so one FM wave is about 3 m long and one Wi-Fi wave about 12 cm. The wave on this site is drawn to that scale against a 1 m ruler, because the size of a wave decides the size of the antenna that catches it.',
    ],
  },
  {
    id: 'hash-chain',
    date: 'Nov 2026',
    tag: 'Security',
    title: 'What a hash chain actually proves',
    summary: 'It shows that a log was changed. It doesn’t show that the log was true.',
    body: [
      'Tracex keeps a hash-chained audit log: each entry includes the hash of the one before it. Change any old entry and every later hash stops matching, so tampering shows up.',
      'The limit matters. A chain proves the record wasn’t altered after it was written. It says nothing about whether the first entry was honest. That’s why evidence is hashed on arrival, as early as possible, and why procedure still matters as much as cryptography.',
    ],
  },
  {
    id: 'target-leakage',
    date: 'Oct 2026',
    tag: 'Networking',
    title: 'The bug that makes a model look brilliant',
    summary: 'Why Netguard NOC splits data by time, and throws some of it away.',
    body: [
      'Netguard NOC predicts whether a device will fail in the next 12 hours. With a normal random split, rows from just before a failure land in both training and test data, so the model effectively sees the answer and the score looks great.',
      'So the data is split per device in time order, 60 / 20 / 20, with a 12-step purge at each boundary, and models are only chosen on the validation set. The scores are less exciting and much more honest.',
    ],
  },
  {
    id: 'na-is-honest',
    date: 'Oct 2026',
    tag: 'Networking',
    title: 'N/A is an honest number',
    summary: 'A monitoring tool that guesses is worse than one that admits it doesn’t know.',
    body: [
      'In NetScope, every value on the dashboard has to come from a real measurement. If a device has no SNMP agent, or Nmap isn’t installed, the field says N/A.',
      'A believable zero or a smoothed-over estimate is dangerous, because someone will trust it during an outage. Netguard NOC follows the same rule: when no model produced a prediction, the API returns null, not a made-up probability.',
    ],
  },
  {
    id: 'never-trust-browser',
    date: 'Oct 2026',
    tag: 'Security',
    title: 'Never trust the browser with money',
    summary: 'How iDAM keeps prices, bookings and payouts out of reach of the client.',
    body: [
      'Anything running in a browser can be edited by the person using it, so in iDAM the client only asks. Prices, bookings, payment confirmation and payouts all run in SECURITY DEFINER database functions or Edge Functions, and clients have no write access to those tables.',
      'The same thinking shaped the gate check. A photo of someone’s pass code is useless alone, because manual check-in also needs the last 4 characters of the number plate. A secure design assumes people will try the obvious shortcut.',
    ],
  },
];

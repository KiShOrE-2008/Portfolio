// Each project's `flow` is drawn as a signal path: one step per node, in order.

export const projects = [
  {
    id: 'idam',
    name: 'iDAM',
    native: 'இடம்',
    channels: ['Full-stack', 'Android'],
    year: '2026',
    status: 'Pre-launch · payments in Razorpay test mode',
    line: 'Book parking in someone’s unused driveway.',
    summary:
      'A two-sided parking marketplace for Madurai and cities like it. Homeowners list spare spaces, drivers find them on a map, book a slot, pay online and get a pass the owner scans at the gate. It runs as a website and as an Android app built from the same React code.',
    flow: [
      'Driver picks a slot',
      'Postgres holds it 15 min',
      'Razorpay Checkout',
      'Server checks signature',
      'QR pass issued',
      'Owner scans at gate',
    ],
    notes: [
      'The browser is never trusted with money. Prices, bookings, check-in and payouts run in SECURITY DEFINER functions and Edge Functions; clients have no write access to those tables.',
      'A photo of someone’s pass code is useless on its own: manual check-in needs the code plus the last 4 characters of the number plate.',
      'Owner payouts go through Razorpay Route and are held until 24 hours after the parking ends, so a cancellation can still be reversed.',
    ],
    stack: ['React 19', 'Vite', 'Tailwind v4', 'Capacitor 8', 'Supabase', 'PostGIS', 'Deno Edge Functions', 'Razorpay', 'Leaflet'],
    repo: 'https://github.com/KiShOrE-2008/iDAM',
  },
  {
    id: 'netscope',
    name: 'NetScope',
    channels: ['Networking', 'Full-stack'],
    year: '2026',
    line: 'Finds the devices on your network and tells you when one goes quiet.',
    summary:
      'Discovers hosts on the local network, keeps checking that they are reachable, and raises an alert when something goes down, gets slow or starts dropping packets. Java backend, React dashboard with live updates over WebSockets.',
    flow: [
      'Read routing table',
      'Scan subnet (ICMP / TCP / Nmap)',
      'Import hosts',
      'Ping each on its own interval',
      'Latency · loss · jitter',
      'Alert opens and closes',
    ],
    notes: [
      'Every number on the dashboard is a real measurement. No SNMP agent or no Nmap means the field says N/A instead of a guess.',
      'Each device is checked on a Java 21 virtual thread, so offline hosts never hold up the rest.',
      'SNMP v2c polling reads uptime, CPU, memory and per-interface traffic from HOST-RESOURCES-MIB and IF-MIB 64-bit counters.',
    ],
    result: 'First version, on a 192.168.1.0/24 test network: 22 devices found, 20 online, 12 answering SNMP.',
    stack: ['Java 21', 'Spring Boot 3.5', 'PostgreSQL 16', 'Flyway', 'React 19', 'WebSockets', 'SNMP', 'Docker'],
    repo: 'https://github.com/KiShOrE-2008/Netscope',
  },
  {
    id: 'netguard',
    name: 'Netguard NOC',
    channels: ['Networking', 'Machine learning'],
    year: '2026',
    line: 'Predicts which router or switch will fail in the next 12 hours.',
    summary:
      'A failure-prediction pipeline for network devices. It takes telemetry, performance and traffic-quality metrics, predicts failures, flags anomalies, diagnoses likely causes and turns them into incidents on a NOC dashboard with a what-if simulator.',
    flow: [
      'Discover (SNMP / NETCONF / RESTCONF)',
      'Collect telemetry',
      'Engineer features',
      'Predict · detect · diagnose',
      'Incident engine',
      'NOC dashboard',
    ],
    notes: [
      'No target leakage: data is split per device in time order (60 / 20 / 20) with a 12-step purge at each boundary, and model selection only ever sees the validation set.',
      'When no model produced a prediction, the API returns null, not a made-up probability.',
      'Incidents move ACTIVE → ACKNOWLEDGED → RESOLVED without duplicate rows for an ongoing problem.',
    ],
    stack: ['Python', 'scikit-learn', 'Isolation Forest', 'SQLite', 'REST API', 'JavaScript'],
    repo: 'https://github.com/KiShOrE-2008/Netguard-NOC',
  },
  {
    id: 'tracex',
    name: 'Tracex',
    channels: ['Cybersecurity', 'Forensics'],
    year: '2026',
    team: 'Built with two teammates',
    line: 'One workspace for investigators to connect calls, money and movement.',
    summary:
      'A digital-forensics workspace that correlates CDR, IPDR, banking, UPI and social-media evidence. It links suspects, numbers, accounts and places into one graph, maps cell-tower pings and produces court-ready reports.',
    flow: [
      'Ingest evidence file',
      'SHA-256 hash recorded',
      'Parse records',
      'Link entities',
      'Map · timeline · money trail',
      'Section 65B report',
    ],
    notes: [
      'Every file is hashed on the way in so the chain of custody can be checked later.',
      'The audit log is hash-chained: each entry includes the previous entry’s hash, so editing history breaks the chain.',
      'Generates Indian Evidence Act Section 65B certificates alongside the case summary.',
    ],
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind v4', 'Leaflet', 'PapaParse'],
    repo: 'https://github.com/KiShOrE-2008/Tracex',
  },
  {
    id: 'riskguard',
    name: 'RiskGuard AI',
    channels: ['Cybersecurity', 'Full-stack'],
    year: '2026',
    team: 'Razorpay hackathon · Track 2',
    line: 'Catches fraud rings, not just single bad payments.',
    summary:
      'A payment-risk platform that scores transactions with a behavioural model and an anomaly detector, then links customers, devices and IPs into a graph to expose coordinated multi-account fraud.',
    flow: [
      'Payment arrives',
      'XGBoost score',
      'Isolation Forest check',
      'FraudGraph links devices / IPs',
      'Legitimacy signals',
      'Risk decision',
    ],
    notes: [
      'Legitimacy signals are scored alongside risk so good customers are not blocked by a single odd-looking payment.',
      'An investigation agent calls tools for device history, IP history, graph relationships and the ML score, then writes its assessment.',
    ],
    stack: ['FastAPI', 'PostgreSQL', 'React', 'NetworkX', 'XGBoost', 'Gemini'],
    repo: 'https://github.com/KiShOrE-2008/RiskGuard',
  },
];

export const smallerWork = [
  { name: 'GitQuest', what: 'Learn Git through story missions with a live commit graph', repo: 'https://github.com/KiShOrE-2008/GitQuest' },
  { name: 'Password Checker', what: 'Entropy, pattern detection and crack-time estimates in Python', repo: 'https://github.com/KiShOrE-2008/Password_Checker' },
];

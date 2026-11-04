// `usedIn` is optional: it prints the project that proves the skill next to its name.

export const skills = [
  {
    group: 'Languages',
    items: [
      { name: 'Python', usedIn: 'Netguard NOC' },
      { name: 'Java', usedIn: 'NetScope' },
      { name: 'JavaScript' },
      { name: 'TypeScript', usedIn: 'iDAM' },
      { name: 'C' },
      { name: 'C++' },
    ],
  },
  {
    group: 'Frontend',
    items: [
      { name: 'HTML5' },
      { name: 'CSS3' },
      { name: 'React.js', usedIn: 'iDAM' },
      { name: 'Tailwind CSS', usedIn: 'iDAM' },
      { name: 'Vite', usedIn: 'This site' },
      { name: 'GSAP', usedIn: 'This site' },
      { name: 'Three.js' },
    ],
  },
  {
    group: 'Backend',
    items: [
      { name: 'Java Spring Boot', usedIn: 'NetScope' },
      { name: 'Node.js' },
      { name: 'Express.js' },
      { name: 'Python FastAPI', usedIn: 'RiskGuard' },
      { name: 'Flask' },
      { name: 'REST API Development' },
      { name: 'WebSockets', usedIn: 'NetScope' },
    ],
  },
  {
    group: 'Databases',
    items: [
      { name: 'PostgreSQL', usedIn: 'NetScope' },
      { name: 'MongoDB' },
      { name: 'MySQL' },
      { name: 'Supabase', usedIn: 'iDAM' },
    ],
  },
  {
    group: 'Cybersecurity',
    items: [
      { name: 'Application Security' },
      { name: 'Authentication & Authorization' },
      { name: 'JWT' },
      { name: 'Password Hashing', usedIn: 'Password Checker' },
      { name: 'CSRF Protection', usedIn: 'NetScope' },
      { name: 'Role-Based Access Control', usedIn: 'iDAM' },
      { name: 'Security Auditing Fundamentals' },
    ],
  },
  {
    group: 'Networking',
    items: [
      { name: 'TCP/IP' },
      { name: 'Network Discovery', usedIn: 'NetScope' },
      { name: 'SNMP', usedIn: 'NetScope' },
      { name: 'Nmap Integration', usedIn: 'NetScope' },
      { name: 'Network Monitoring', usedIn: 'NetScope' },
      { name: 'DNS Diagnostics', usedIn: 'NetScope' },
      { name: 'Network Telemetry', usedIn: 'Netguard NOC' },
    ],
  },
  {
    group: 'Mobile & Integrations',
    items: [
      { name: 'Android Development with Capacitor', usedIn: 'iDAM' },
      { name: 'QR Code Integration', usedIn: 'iDAM' },
      { name: 'Third-Party API Integration', usedIn: 'iDAM' },
    ],
  },
  {
    group: 'DevOps & Tools',
    items: [
      { name: 'Git' },
      { name: 'GitHub' },
      { name: 'Docker', usedIn: 'NetScope' },
      { name: 'Docker Compose', usedIn: 'NetScope' },
      { name: 'Linux' },
      { name: 'Maven', usedIn: 'NetScope' },
      { name: 'Vercel', usedIn: 'This site' },
      { name: 'VS Code' },
    ],
  },
];

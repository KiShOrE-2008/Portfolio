export const links = {
  email: 'kv.kishorevijay@gmail.com',
  github: 'https://github.com/KiShOrE-2008',
  linkedin: 'https://www.linkedin.com/in/kishore-k-v-090491349/',
  leetcode: 'https://leetcode.com/u/Kishore2008/',
  resume: '/Kishore_KV_Resume.pdf',
};

// Every place to find me. `service` and `handle` are what the contact "scan" prints.
export const socials = [
  { service: 'email', label: 'Email', handle: 'kv.kishorevijay@gmail.com', url: 'mailto:kv.kishorevijay@gmail.com' },
  { service: 'github', label: 'GitHub', handle: 'KiShOrE-2008', url: 'https://github.com/KiShOrE-2008' },
  { service: 'linkedin', label: 'LinkedIn', handle: 'kishore-k-v', url: 'https://www.linkedin.com/in/kishore-k-v-090491349/' },
  { service: 'leetcode', label: 'LeetCode', handle: 'Kishore2008', url: 'https://leetcode.com/u/Kishore2008/' },
  { service: 'codolio', label: 'Codolio', handle: 'Kishore2008', url: 'https://codolio.com/profile/Kishore2008' },
  { service: 'skillrack', label: 'SkillRack', handle: 'Kishore_k_v-2008', url: 'https://www.skillrack.com/faces/resume.xhtml?id=553019&key=Kishore_k_v-2008' },
  { service: 'resume', label: 'Résumé', handle: 'Kishore_KV_Resume.pdf', url: '/Kishore_KV_Resume.pdf' },
];

export const channels = [
  { ch: 'CH1', name: 'Full-stack web', state: 'active' },
  { ch: 'CH2', name: 'App development', state: 'active' },
  { ch: 'CH3', name: 'Networking', state: 'active' },
  { ch: 'CH4', name: 'Cybersecurity', state: 'active' },
  { ch: 'CH5', name: 'Radio technology', state: 'tuning' },
];

export const internships = [
  {
    role: 'Cyber Security Student Intern',
    org: 'Amroha Police, Uttar Pradesh',
    program: 'APCSIP-2026, at Shri Venkateshwara University',
    when: '11 – 22 June 2026',
    where: 'Moradabad, UP',
    covered: [
      ['OSINT', 'Google dorking, reverse image search, digital-footprint analysis, MITRE ATT&CK'],
      ['Forensics', 'Evidence integrity and hashing, AD1 / E01 images, FTK, Oxygen, Magnet Axiom, Belkasoft'],
      ['Malware', 'Android malware, C2 infrastructure, droppers, indicators of compromise'],
      ['Fraud', 'UPI and OTP scams, mule accounts, SIM-swap, the NCRP reporting portal'],
      ['Law', 'IT Act, DPDPA 2023, GDPR basics, limits of ethical hacking'],
    ],
    credential: 'Certificate APCSIP/2026/472',
  },
  {
    role: 'Ethical Hacking Intern',
    org: 'EduSkills Academy',
    program: 'AICTE–EduSkills virtual internship, 10 weeks',
    when: 'Jan – Mar 2026',
    where: 'Remote',
    covered: [
      ['Practice', 'Kali Linux tooling, basic web-app penetration testing, vulnerability assessment'],
      ['Theory', 'Malware types, social engineering and phishing, secure communication'],
    ],
    credential: 'Credential 2026-2986DE35C8',
  },
];

export const photos = [
  { src: '/img/internship_5.webp', w: 1600, h: 1297, caption: 'At the Moradabad range office' },
  { src: '/img/internship_4.webp', w: 1600, h: 793, caption: 'APCSIP-2026 delegates and interns, 11–22 June' },
  { src: '/img/internship_6.webp', w: 1200, h: 1600, caption: 'Opening day, 11 June' },
  { src: '/img/internship_3.webp', w: 1600, h: 1353, caption: 'Certificate, ID card and offer letter' },
  { src: '/img/internship_7.webp', w: 1200, h: 1600, caption: 'Shri Venkateshwara University, 22 June' },
  { src: '/img/apcsip_certificate.webp', w: 1024, h: 724, caption: 'Certificate of completion' },
];

export const education = [
  { what: 'B.Tech, Information Technology', where: 'Chennai Institute of Technology', when: '2025 – 2029' },
  { what: 'Higher Secondary, PCMCS', where: 'Shri Vidhya Mandhir', when: '2024 – 2025' },
  { what: 'AI & Data Science, 8-week course', where: 'IIT Madras', when: 'Oct 2024' },
];

export const certifications = [
  { what: 'Python Essentials 2', who: 'Cisco Networking Academy', when: 'May 2026', url: 'https://www.skillrack.com/cert/608096/FYR' },
  { what: 'Cybersecurity Job Simulation', who: 'Forage · Mastercard', when: 'May 2026' },
  { what: 'Python (Basic)', who: 'HackerRank', when: 'Feb 2026' },
  { what: 'Cybersecurity Career Starter', who: 'Hack & Fix', when: 'Jan 2026' },
  { what: 'Introduction to Cybersecurity', who: 'Cisco', when: 'Dec 2025' },
  { what: 'Python Essentials 1', who: 'Cisco', when: 'Jul 2025', url: 'https://www.skillrack.com/cert/608000/XYD' },
];

// Radio log, newest first. Add an entry each time you build or learn something.
export const radioLog = [
  { when: 'Nov 2026', entry: 'Started learning radio technology. Entries begin here.' },
];

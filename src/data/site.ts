export const site = {
  name: 'Imran Mazhar',
  url: 'https://imranmz.github.io',
  email: 'heyimran.pdf@gmail.com',
  phone: '+92 321-1396227',
  phoneHref: 'tel:+923211396227',
  whatsapp:
    'https://wa.me/923211396227?text=Hi%20Imran%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20talk.',
  github: 'https://github.com/ImranMZ',
  linkedin: 'https://www.linkedin.com/in/imran-mazhar-a8a514407',
  location: 'Muzaffargarh, Punjab, Pakistan',
  resume: '/imran-mazhar-resume.pdf',
} as const

export const navLinks = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
] as const

export interface TimelineEntry {
  title: string
  org: string
  dates: string
  badge?: string
  bullets?: string[]
}

export const experience: TimelineEntry[] = [
  {
    title: 'Public Service Assistant — Front Desk Officer',
    org: 'Punjab Police · Muzaffargarh',
    dates: 'Nov 2023 – Present',
    badge: 'Current',
    bullets: [
      'Front desk support and visitor queries in an IT-enabled office',
      'Data entry and internal database record maintenance',
      'Report processing, verification, and preparation',
      'System monitoring and basic IT troubleshooting',
    ],
  },
  {
    title: 'Computer Operator',
    org: 'National News Agency, Muzaffargarh',
    dates: '2019 – 2023',
  },
]

export const education: TimelineEntry[] = [
  {
    title: 'B.S. Computer Science',
    org: 'Multan University of Science and Technology',
    dates: 'Nov 2024 – Nov 2028',
    badge: 'In progress',
    bullets: [
      'Programming Fundamentals, OOP, Data Structures, Databases',
      'Member, Information and Computer Sciences Society',
      'Python and web development workshops; coding competitions',
    ],
  },
  {
    title: 'Intermediate in Computer Science',
    org: 'Govt. Graduate College',
    dates: '2020 – 2022',
  },
]

export interface SkillGroup {
  title: string
  items: string[]
}

export const skillGroups: SkillGroup[] = [
  {
    title: 'Languages',
    items: ['JavaScript', 'TypeScript', 'Python', 'C / C++'],
  },
  {
    title: 'Web & Tools',
    items: ['React', 'Vite', 'Git & GitHub', 'Chrome Extensions (MV3)'],
  },
  {
    title: 'Systems & Data',
    items: ['Database Systems', 'Data Entry & Records'],
  },
  {
    title: 'IT & Security',
    items: ['IT Support & Troubleshooting', 'Networking Fundamentals'],
  },
]

export const highlights = [
  {
    title: 'Education',
    lines: ['B.S. Computer Science', 'Multan University of Science and Technology'],
    meta: 'Expected 2028',
  },
  {
    title: 'Current Role',
    lines: ['Public Service Assistant — Front Desk', 'Punjab Police, Muzaffargarh'],
    meta: 'Since November 2023',
  },
  {
    title: 'Currently Learning',
    lines: ['Cybersecurity, Networking, Automation'],
    meta: 'Cisco Networking & Security Essentials certified',
  },
]

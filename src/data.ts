// Every word on the site lives here (the 3D scene reads its labels from here too).
// Edit this file, rebuild, redeploy.
// Mirrors ../facts.json. Leave a string empty ("") to hide that field.

export const profile = {
  name: 'Namburi Rishika',
  first: 'Rishika',
  last: 'Namburi',
  initials: 'NR',
  site: 'https://rishikas.cv',
  email: 'rishikanamburi@gmail.com',
  github: 'Rishi-466',
  linkedin: '', // TODO: paste the full LinkedIn URL; the link stays hidden while empty
  // Photo: drop the file at /public/rishika.jpg and set photo: '/rishika.jpg'.
  // While empty, the NR monogram badge is shown instead.
  photo: '',
  location: 'Hyderabad, India',
  intro:
    'I study artificial intelligence and build systems that show their working: models that cite their sources, flag their own uncertainty, and stay useful to people in health, public services and climate.',
  statement:
    'Good AI should be able to say where an answer came from, and say "I don\u2019t know" when it doesn\u2019t. That is the habit I bring to every project, from a welfare-scheme assistant that refuses to answer without a citation to a health app that runs its checks on your own phone.',
}

export const education = {
  degree: 'B.Tech, Artificial Intelligence & Machine Learning',
  school: 'Malla Reddy University, Hyderabad',
  graduation: 2027,
  cgpa: 9.39,
  cgpaScale: 10,
}

export type Experience = { org: string; role: string; dates: string }
// role / dates: '' hides the field (unconfirmed entries are left empty on purpose).
export const experience: Experience[] = [
  { org: 'Studlyf', role: '', dates: '' },
  { org: 'Swecha (open source)', role: '', dates: '' },
  { org: 'ExcelR', role: '', dates: '' },
  { org: 'Vault of Codes', role: 'Intern', dates: '2025' },
  { org: 'CodSoft', role: 'Web Development Intern', dates: '2025' },
]

export const hackathons = {
  note: 'National and international wins, built as a team with Nikshith Nooka.',
  // rank: 1 / 2 / 3 for a placing, 0 for a win with no placing given
  list: [
    { event: 'Paranox 2.0', detail: 'Duality AI, New Delhi', result: '1st place', rank: 1 },
    { event: 'HACK-A-THON 1.0', detail: 'eHRS, international', result: '3rd place', rank: 3 },
    { event: 'Darknetrix', detail: 'GeoSick AI', result: 'Winner', rank: 0 },
    { event: 'Code Surfers', detail: 'GeoSick AI', result: 'Winner', rank: 0 },
    { event: 'Aignite', detail: 'Performance Predictor', result: 'Winner', rank: 0 },
    { event: 'Promptathon', detail: 'Ojas AI', result: 'Winner', rank: 0 },
    { event: 'Build With AI', detail: 'VanRaksha', result: 'Winner', rank: 0 },
    { event: 'Nav Nirman', detail: 'PetGuide AI', result: 'Winner', rank: 0 },
  ],
}

export type Project = {
  name: string
  blurb: string
  repo: string
  live?: string
  upstream?: string
  image?: string
  team: boolean
  tags: string[]
  line?: string // short line shown above the blurb
}

export const TEAM_LABEL = 'Team project \u00b7 with Nikshith Nooka'

export const projects: Project[] = [
  {
    name: 'GovReason-RAG',
    blurb: 'Evidence-contracted RAG for Indian welfare schemes that refuses to answer without a cited source.',
    repo: 'https://github.com/Rishi-466/GovReason-Rag',
    upstream: 'https://github.com/nikshith-nooka/GovReason-Rag',
    live: 'https://govreason.rishikas.cv',
    image: 'govreason',
    line: 'No source, no answer.',
    team: true,
    tags: ['RAG', 'Civic tech'],
  },
  {
    name: 'GovBench-Clinical',
    blurb: 'Benchmark and clinician workbench for governed multi-agent clinical AI.',
    repo: 'https://github.com/Rishi-466/GovMed-AI',
    upstream: 'https://github.com/nikshith-nooka/GovMed-AI',
    live: 'https://govmed.rishikas.cv',
    image: 'govbench',
    line: 'Agents get checked before they get trusted.',
    team: true,
    tags: ['Multi-agent', 'LLM evals', 'Health'],
  },
  {
    name: 'GeoSick',
    blurb: 'Health risks around you, checked on your device: air, UV, heat, a photo hazard scan and a symptom checker. Won Darknetrix and Code Surfers.',
    repo: 'https://github.com/Rishi-466/GeoSick--AI',
    upstream: 'https://github.com/nikshith-nooka/GeoSick--AI',
    live: 'https://geosick.rishikas.cv',
    image: 'geosick',
    line: 'Your surroundings, read on your own device.',
    team: true,
    tags: ['On-device AI', 'Health'],
  },
  {
    name: 'Plastivize',
    blurb: 'Computer-vision plastic sorting with gamified recycling rewards.',
    repo: 'https://github.com/Rishi-466/Plastivize-AI',
    upstream: 'https://github.com/nikshith-nooka/Plastivize-AI',
    live: 'https://plastivize.rishikas.cv',
    image: 'plastivize',
    line: 'Scan it. Sort it. Earn it.',
    team: true,
    tags: ['Computer vision', 'Climate'],
  },
  {
    name: 'MediZen',
    blurb: 'Medical info web app: anatomy explorer, medicine scanner and city health reports.',
    repo: 'https://github.com/Rishi-466/MediZen',
    team: false,
    tags: ['Web', 'Health'],
  },
  {
    name: 'Product Manager',
    blurb: 'E-commerce product CRUD app, built during ExcelR.',
    repo: 'https://github.com/Rishi-466/product-manager-excelr',
    team: false,
    tags: ['Web'],
  },
  {
    name: 'Engagement Invitation',
    blurb: 'Animated web invitation with a timeline, gallery and countdown.',
    repo: 'https://github.com/Rishi-466/engagement-invitation',
    team: false,
    tags: ['Web', 'Motion'],
  },
]

export const skills: { group: string; items: string[] }[] = [
  {
    group: 'AI & ML',
    items: ['Python', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'LangChain', 'Hugging Face', 'ONNX Runtime', 'Ollama', 'OpenCV', 'RAG', 'Multi-agent systems', 'LLM evals'],
  },
  { group: 'Web', items: ['TypeScript', 'React', 'Next.js', 'Node.js', 'FastAPI', 'Tailwind CSS', 'Three.js'] },
  { group: 'Data & cloud', items: ['PostgreSQL', 'MongoDB', 'Supabase', 'Firebase', 'Docker', 'GCP', 'AWS', 'Git'] },
]

// Headlines and small interface copy.
export const copy = {
  title: 'Namburi Rishika \u00b7 AI/ML student building AI that shows its work',
  description:
    'Namburi Rishika is an AI/ML student at Malla Reddy University, Hyderabad (CGPA 9.39, class of 2027) and an eight-time hackathon winner building trustworthy AI for health, civic tech and the planet.',
  heroEyebrow: 'AI & ML \u00b7 Hyderabad \u00b7 Class of 2027',
  heroLead: 'I build AI that shows its work.',
  heroCue: 'Scroll to send the bead down the wire',
  about: 'Learn the theory. Ship the proof.',
  wins: 'Eight wins.',
  solo: 'Built solo.',
  skills: 'One bead per tool.',
  contact: 'Say hello.',
  contactNote: 'Email is the fastest way to reach me.',
}

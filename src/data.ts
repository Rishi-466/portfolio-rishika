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

// Win photos live in /public/wins as <slug>-<width>.webp. widths lists the files that exist;
// a photo is never shown wider than its largest file (Paranox is a small original).
// alt describes the scene without naming or describing the people in it.
// rows: the fact lines on the story card. Only things stated in facts.json or legible in the photo.
// story: 60 to 110 words, written from facts.json, the project READMEs and what the photo shows.
// storyDraft: true means the owner has not yet read and approved the story. Edit freely, then set false.
export type Win = {
  event: string
  slug: string
  detail: string
  result: string
  rank: number // 1 / 2 / 3 for a placing, 0 for a win with no placing given
  photo: { w: number; h: number; widths: number[] }
  alt: string
  rows: [string, string][]
  story: string
  storyDraft: boolean
}
export type Win = {
  slug: string // story card address: rishikas.cv/#win-<slug>
  event: string
  detail: string
  result: string
  rank: number // 1 / 2 / 3 for a placing, 0 for a win with no placing given
  photo: { w: number; h: number } // real pixel size of /public/wins/<slug>.webp (never shown larger than this)
  alt: string
  seen: string // what is legibly visible in the photo
  story: string
  // storyDraft: true = written from the record and the photo only. Replace `story` with your own
  // memory of the day and set this to false.
  storyDraft: boolean
}

export const hackathons: { note: string; list: Win[] } = {
  note: 'National and international wins, built as a team with Nikshith Nooka.',
  list: [
    {
      slug: 'paranox',
      event: 'Paranox 2.0',
      detail: 'Duality AI, New Delhi',
      result: '1st place',
      rank: 1,
      photo: { w: 458, h: 306 },
      alt: 'Team on stage at Paranox 2.0 in front of a screen that reads "Best Duality AI\u2019s Space Track Team".',
      seen: 'The screen behind the stage reads \u201cBest Duality AI\u2019s Space Track Team\u201d.',
      story:
        'The screen behind the stage says it in full: Best Duality AI\u2019s Space Track Team. Paranox 2.0 is the New Delhi one, and the one that ended in first place. A hackathon hands you a problem and a clock, and in the end only one thing counts: whether the build holds up when the judges are looking at it. Ours held. It is the win I point to first, because the proof is glowing on the wall behind us and there is nothing left to argue about.',
      storyDraft: true,
    },
    {
      slug: 'hackathon-1',
      event: 'HACK-A-THON 1.0',
      detail: 'eHRS, international',
      result: '3rd place',
      rank: 3,
      photo: { w: 1024, h: 682 },
      alt: 'Team holding certificates at HACK-A-THON 1.0 in front of a St. Peter\u2019s Engineering College banner.',
      seen: 'Certificates in hand, under a St. Peter\u2019s Engineering College banner.',
      story:
        'The record is short: eHRS, international, third place. The photo fills in the ending, certificates in hand under a St. Peter\u2019s Engineering College banner. Third is a useful place to finish. First tells you that you were right; third tells you exactly what to rebuild, and that list is worth more than the applause. We went home with the certificates and the list, and I still count this as a win, because we came back from it better than we arrived.',
      storyDraft: true,
    },
    {
      slug: 'darknetrix',
      event: 'Darknetrix',
      detail: 'GeoSick AI',
      result: 'Winner',
      rank: 0,
      photo: { w: 1024, h: 682 },
      alt: 'Team holding certificates on stage at Darknetrix in front of a Loyola Academy banner.',
      seen: 'On stage with certificates, in front of a Loyola Academy banner.',
      story:
        'GeoSick asks a plain question: what is around me right now that could make me ill? The air, the sun, the heat, a photo of the street outside. At Darknetrix that question won, and the photo shows the stage, the certificates and a Loyola Academy banner. The first hackathon version leaned on paid AI services. The version that is live today replaced them with models that run on your own device, so photos and symptoms are never uploaded. The win was where the real work started.',
      storyDraft: true,
    },
    {
      slug: 'code-surfers',
      event: 'Code Surfers',
      detail: 'GeoSick AI',
      result: 'Winner',
      rank: 0,
      photo: { w: 1024, h: 457 },
      alt: 'Team standing together holding the award at Code Surfers.',
      seen: 'The team holding the award between them.',
      story:
        'Same project, another room, same result. GeoSick went to Code Surfers and won again, and winning twice matters more than winning once: an idea that convinces one set of judges might be a lucky pitch, an idea that convinces two is starting to look like a product. The pitch is one sentence long. Your surroundings affect your health, and you should be able to check them yourself. In the photo the team is holding the award between them.',
      storyDraft: true,
    },
    {
      slug: 'aignite',
      event: 'Aignite',
      detail: 'Performance Predictor',
      result: 'Winner',
      rank: 0,
      photo: { w: 1024, h: 458 },
      alt: 'Team holding a certificate and a trophy at Aignite in front of a Malla Reddy University backdrop.',
      seen: 'A certificate and a trophy, in front of a Malla Reddy University backdrop.',
      story:
        'Aignite was on home ground: the backdrop in the photo carries the Malla Reddy University name, and in front of it there is a certificate and a trophy. The project was called Performance Predictor. Prediction is the oldest promise in machine learning and the easiest one to fake on a slide, so the only honest demo is a model making its call in front of people who can check the answer. This one came home with the trophy.',
      storyDraft: true,
    },
    {
      slug: 'promptathon',
      event: 'Promptathon',
      detail: 'Ojas AI',
      result: 'Winner',
      rank: 0,
      photo: { w: 1024, h: 457 },
      alt: 'Team posing at Promptathon in front of a Malla Reddy University banner that reads "Internal Hackathon 2025".',
      seen: 'The banner reads \u201cInternal Hackathon 2025\u201d, Malla Reddy University.',
      story:
        'The banner behind the team reads Internal Hackathon 2025, Malla Reddy University. An internal contest sounds like the gentle kind. It is not: the other teams are people you share a campus with, and you will see every one of them again next week. Our entry was Ojas AI, and it won. There are no stage lights in this photo, just the team standing in front of the banner, which is what most real wins look like.',
      storyDraft: true,
    },
    {
      slug: 'build-with-ai',
      event: 'Build With AI',
      detail: 'VanRaksha',
      result: 'Winner',
      rank: 0,
      photo: { w: 1024, h: 457 },
      alt: 'Team standing beside large letters that spell "AI DAYS" at Build With AI.',
      seen: 'Giant letters beside the team spell \u201cAI DAYS\u201d.',
      story:
        'The giant letters beside the team spell AI DAYS. Build With AI is where VanRaksha won, and the name of the event is the whole brief: not a talk about AI, not slides about AI. Build with it, and show the thing working. That is my favourite kind of rule, because it leaves nowhere to hide. Either the build runs or it does not. VanRaksha was built, shown, and judged the winner.',
      storyDraft: true,
    },
    {
      slug: 'nav-nirman',
      event: 'Nav Nirman',
      detail: 'PetGuide AI',
      result: 'Winner',
      rank: 0,
      photo: { w: 1024, h: 457 },
      alt: 'Team presenting at Nav Nirman beside a poster that reads "Department of AIML".',
      seen: 'Mid-presentation, beside a \u201cDepartment of AIML\u201d poster.',
      story:
        'A pet cannot tell you what hurts. PetGuide AI was our answer to that: pet health triage with breed identification, skin photo checks and nutrition plans, run on the owner\u2019s own device. At Nav Nirman the idea was presented beside a Department of AIML poster, and that is the moment in the photo: mid-pitch, not mid-celebration. I like that this is the picture that survived. The explaining came first. The win came after.',
      storyDraft: true,
    },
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
  // The "how it works" card. Every line is taken from the project's own README.
  what?: string
  how?: string[]
  uses?: string[] // skills (names from the skills list below) that the README lists for this project
}

export const TEAM_LABEL = 'Team project \u00b7 with Nikshith Nooka'

export const projects: Project[] = [
  {
    name: 'GovReason-RAG',
    what: 'Ask about an Indian welfare scheme. Keyword search finds it in a catalogue of 4,986 Central and State schemes, written rules check your details against it, and the source is shown with the answer.',
    how: [
      'BM25 keyword search over each scheme\u2019s name, department, target group and summary.',
      'Written rules check age, income, land and state. If a detail is missing, the app asks for it instead of guessing.',
      'Answers in English, Hindi and Telugu. Voice input runs in the browser through Whisper tiny.',
      'No language model is used on the live site, and it says so: this is not an official eligibility decision.',
    ],
    uses: ['Python', 'Next.js', 'RAG', 'Hugging Face'],
    blurb: 'Evidence-contracted RAG for Indian welfare schemes that refuses to answer without a cited source.',
    repo: 'https://github.com/Rishi-466/GovReason-Rag',
    upstream: 'https://github.com/nikshith-nooka/GovReason-Rag',
    live: 'https://govreason.rishikas.cv',
    image: 'govreason',
    line: 'No source, no answer.',
    what: 'Ask about an Indian welfare scheme. It searches a catalogue of 4,986 Central and State schemes, checks your details against written rules, and tells you which rule passed, which failed, and which needs a detail you have not given yet. Every answer shows its source.',
    how: [
      'Keyword search (BM25) plus written eligibility rules. No language model runs on the live site.',
      'Change one detail, such as income, age or state, and watch which schemes open or close.',
      'A missing detail is asked for, never guessed. Nothing about you is stored and there are no accounts.',
      'A small life-event classifier (TF-IDF and logistic regression, 0.63 MB) runs in the browser.',
    ],
    caveat: 'Not an official eligibility decision.',
    team: true,
    tags: ['RAG', 'Civic tech'],
  },
  {
    name: 'GovBench-Clinical',
    what: 'Measures whether governance checks in a multi-agent clinical LLM pipeline change its accuracy, against simple baselines. The site is a read-only viewer of the measured results.',
    how: [
      'Four checks: a grounding verifier, a safety validator, a consistency checker and a simulated attending review.',
      '300 MedQA-USMLE questions go through the same pipeline at five governance levels.',
      'Reported as measured: 43.0% with no checks, 37.3% with every check fed back, and nothing significant after Holm correction.',
      '14 contraindication rules, ported to JavaScript and parity-tested on 1,854 cases.',
    ],
    uses: ['Python', 'FastAPI', 'React', 'Multi-agent systems', 'LLM evals'],
    blurb: 'Benchmark and clinician workbench for governed multi-agent clinical AI.',
    repo: 'https://github.com/Rishi-466/GovMed-AI',
    upstream: 'https://github.com/nikshith-nooka/GovMed-AI',
    live: 'https://govmed.rishikas.cv',
    image: 'govbench',
    line: 'Agents get checked before they get trusted.',
    what: 'A benchmark that asks an uncomfortable question: do governance checks in a multi-agent clinical LLM pipeline actually change its accuracy? It runs 300 MedQA-USMLE questions through the same pipeline at five governance levels and stores every run so each one can be replayed.',
    how: [
      'Four checks: a grounding verifier, a safety validator, a consistency checker and a simulated attending review.',
      'Closed loop: serious concerns send the diagnosis back for one revision instead of only annotating it.',
      'The honest result: 43.0% with no checks, 37.3% with every check fed back, and nothing significant after correction. The findings are negative and methodological.',
      'Python, FastAPI and SQLite for the runs; React and a Cloudflare Worker for the site.',
    ],
    caveat: 'Research software. It must not be used to diagnose or treat patients.',
    team: true,
    tags: ['Multi-agent', 'LLM evals', 'Health'],
  },
  {
    name: 'GeoSick',
    what: 'Health risks around you, from the air outside to a photo of your street, checked in your browser with no account and no API keys.',
    how: [
      'Area Scan: DINOv2-small with a trained hazard head, right on 86.9% of 297 test photos.',
      'Every message goes through a crisis and emergency check before anything else.',
      'Prescription Reader: tesseract.js with fuzzy matching. Voice: Whisper tiny, on the device.',
      'Live data from Open-Meteo, OpenStreetMap and the WHO feed.',
      'Began at a hackathon in March 2026 on paid AI services. This version replaces them with models trained for it.',
    ],
    uses: ['React', 'TypeScript', 'Tailwind CSS'],
    blurb: 'Health risks around you, checked on your device: air, UV, heat, a photo hazard scan and a symptom checker. Won Darknetrix and Code Surfers.',
    repo: 'https://github.com/Rishi-466/GeoSick--AI',
    upstream: 'https://github.com/nikshith-nooka/GeoSick--AI',
    live: 'https://geosick.rishikas.cv',
    image: 'geosick',
    line: 'Your surroundings, read on your own device.',
    what: 'GeoSick helps you spot health risks around you: what the air, sun and heat are like right now, what a photo of your surroundings shows, what to do about symptoms, and which medicines are named on a prescription.',
    how: [
      'Live air quality, UV, heat, cold, pollen and rain risk for where you are or any place on the globe.',
      'Area Scan reads hazards in a photo with DINOv2-small features and a small trained head: 86.9% right on 297 test photos.',
      'Every message passes a crisis and emergency check before anything else.',
      'No API keys, no paid services, no server. Photos, symptoms and prescriptions are not uploaded.',
    ],
    caveat: 'Not a medical device. It does not diagnose and does not replace a doctor or pharmacist.',
    team: true,
    tags: ['On-device AI', 'Health'],
  },
  {
    name: 'Plastivize',
    what: 'Take a photo of a plastic item, see which of six resin types it is probably made of, and learn how to recycle or reuse it. In your browser, with no sign-up and no server.',
    how: [
      'Scanner: DINOv2-small features with logistic regression, trained on PlasticWaste-DB.',
      '90.5% right on 336 test photos. On 24 photos from outside the dataset it got 12, and the README says so.',
      'Chat: all-MiniLM-L6-v2 picks the closest written note. Voice: Whisper tiny.',
      'Eco-Points: 10 per scan, for fun, worth nothing outside the app.',
    ],
    uses: ['Python', 'Scikit-learn', 'React', 'TypeScript', 'Tailwind CSS', 'ONNX Runtime', 'Hugging Face'],
    blurb: 'Computer-vision plastic sorting with gamified recycling rewards.',
    repo: 'https://github.com/Rishi-466/Plastivize-AI',
    upstream: 'https://github.com/nikshith-nooka/Plastivize-AI',
    live: 'https://plastivize.rishikas.cv',
    image: 'plastivize',
    line: 'Scan it. Sort it. Earn it.',
    what: 'Take a photo of a plastic item, see what it is probably made of, and learn how to recycle or reuse it. It runs in your browser with no sign-up and no server.',
    how: [
      'The scanner suggests one of six resin types; you confirm it with the number in the recycling triangle.',
      'DINOv2-small features and logistic regression: 90.5% right on 336 test photos from the training source, 12 of 24 on unrelated photos.',
      'Recycling rules per type, reuse ideas with step-by-step guides, and a chat that answers from written notes.',
      'Photos are never uploaded, and after the first visit it works offline.',
    ],
    caveat: 'A photo cannot prove what an item is made of. The number on the item decides.',
    team: true,
    tags: ['Computer vision', 'Climate'],
  },
  {
    name: 'MediZen',
    uses: ['React', 'TypeScript', 'Supabase', 'Three.js'],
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
  winsHint: 'Pick a win for its photo and story.',
  storyCta: 'Photo and story',
  howCta: 'How it works',
  skillsCta: 'Where I used it',
}

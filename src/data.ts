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
// story: 60 to 110 words, written only from facts.json, the project READMEs and what the photo shows.
// No invented scores, quotes, dates, team sizes or prize money, and nobody in a photo is named or described.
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

export const hackathons: { note: string; credit: string; list: Win[] } = {
  note: 'National and international wins, built as a team with Nikshith Nooka.',
  credit: 'Team win \u00b7 with Nikshith Nooka',
  list: [
    {
      event: 'Paranox 2.0',
      slug: 'paranox',
      detail: 'Duality AI, New Delhi',
      result: '1st place',
      rank: 1,
      photo: { w: 458, h: 306, widths: [458] },
      alt: 'Team receiving the award on stage at Paranox 2.0, under a screen that reads Best Duality AI\u2019s Space Track Team.',
      rows: [
        ['Track', 'Duality AI Space Track'],
        ['Where', 'New Delhi'],
      ],
      story:
        'Look at the screen behind the stage. In looping script it says \u201cBest Duality AI\u2019s Space Track Team\u201d, which is a very elegant way of announcing first place. Paranox 2.0 took the team to New Delhi for the Duality AI track, and this is the frame where the trip pays off: a microphone, a handover, and a slide doing all the bragging so that nobody on stage has to. Of the eight wins on this wire, this is the one that sits at the top of the list.',
      storyDraft: true,
    },
    {
      event: 'HACK-A-THON 1.0',
      slug: 'hack-a-thon',
      detail: 'eHRS, international',
      result: '3rd place',
      rank: 3,
      photo: { w: 960, h: 639, widths: [480, 960] },
      alt: 'Team holding certificates at HACK-A-THON 1.0, in front of a St. Peter\u2019s Engineering College banner.',
      rows: [
        ['Entry', 'eHRS'],
        ['Level', 'International'],
        ['Banner', 'St. Peter\u2019s Engineering College'],
      ],
      story:
        'The banner says \u201cWelcome to HACK-A-THON 1.0\u201d, and the hyphens are doing a lot of work. This one was international, the banner behind the team carries the St. Peter\u2019s Engineering College name, and the entry was eHRS. Third place is the kind of result that stings for about a minute, until you count how many teams never reach a podium at all. Then the certificates come out, an envelope changes hands, and everyone squeezes into one frame. Bronze, worn like gold.',
      storyDraft: true,
    },
    {
      event: 'Darknetrix',
      slug: 'darknetrix',
      detail: 'GeoSick AI',
      result: 'Winner',
      rank: 0,
      photo: { w: 960, h: 639, widths: [480, 960] },
      alt: 'Team receiving certificates on stage at Darknetrix, in front of a Loyola Academy banner.',
      rows: [
        ['Entry', 'GeoSick AI'],
        ['Banner', 'Loyola Academy'],
      ],
      story:
        'Red curtains, a Loyola Academy banner and certificates passing along a line on stage: Darknetrix looked the way a prize-giving should. The entry was GeoSick AI, an idea with one stubborn question behind it: what around me, right now, could make me sick? GeoSick started life at a hackathon and later grew into the on-device version you can open from this site. Darknetrix is where it got to stand on a stage and be handed paper that says winner.',
      storyDraft: true,
    },
    {
      event: 'Code Surfers',
      slug: 'code-surfers',
      detail: 'GeoSick AI',
      result: 'Winner',
      rank: 0,
      photo: { w: 960, h: 428, widths: [480, 960] },
      alt: 'Team receiving the award at Code Surfers, hands joined around it.',
      rows: [
        ['Entry', 'GeoSick AI'],
      ],
      story:
        'Same project, another verdict. GeoSick AI went to Code Surfers and came back a winner, which is the difference between one lucky weekend and an idea that holds up. The photo is the giveaway: no stage, no banner, just the team packed shoulder to shoulder with every hand reaching for the same slip of paper. Winning once proves you can build the thing. Winning twice with the same idea proves that someone other than you believes in it.',
      storyDraft: true,
    },
    {
      event: 'Aignite',
      slug: 'aignite',
      detail: 'Performance Predictor',
      result: 'Winner',
      rank: 0,
      photo: { w: 960, h: 429, widths: [480, 960] },
      alt: 'Team holding a trophy and a certificate at Aignite, in front of a Malla Reddy University backdrop.',
      rows: [
        ['Entry', 'Performance Predictor'],
        ['Backdrop', 'Malla Reddy University'],
      ],
      story:
        'Home turf. The backdrop is a checkerboard of Malla Reddy University crests, the same university where the lectures happen, and that raises the stakes in a funny way: lose here and you hear about it in the corridor on Monday. The entry was Performance Predictor. The photo shows how it ended, with a shield-shaped trophy held front and centre and a certificate of merit beside it. Some wins you travel for. This one only needed a short walk and a steady nerve.',
      storyDraft: true,
    },
    {
      event: 'Promptathon',
      slug: 'promptathon',
      detail: 'Ojas AI',
      result: 'Winner',
      rank: 0,
      photo: { w: 960, h: 428, widths: [480, 960] },
      alt: 'Team with a trophy at Promptathon, under a Malla Reddy University banner that reads Internal Hackathon 2025.',
      rows: [
        ['Entry', 'Ojas AI'],
        ['Banner', 'Malla Reddy University, Internal Hackathon 2025'],
      ],
      story:
        'A prompt is the cheapest thing in AI to write and the hardest thing to get right, which makes a promptathon a strange and wonderful kind of contest. The entry here was Ojas AI. The photo catches the calm afterwards: a Malla Reddy University podium on one side, an \u201cInternal Hackathon 2025\u201d banner overhead, and a trophy held as if it might still be warm. No stage lights and no confetti. Just a quiet room, and the result.',
      storyDraft: true,
    },
    {
      event: 'Build With AI',
      slug: 'build-with-ai',
      detail: 'VanRaksha',
      result: 'Winner',
      rank: 0,
      photo: { w: 960, h: 428, widths: [480, 960] },
      alt: 'Team standing beside giant letters that spell AI DAYS at Build With AI.',
      rows: [
        ['Entry', 'VanRaksha'],
      ],
      story:
        'Every event has that one photo spot, and at this one it was a row of waist-high letters spelling AI DAYS. The entry was VanRaksha, and the brief is right there in the name of the event: build with AI. There is no trophy in this frame and it does not need one. It has the look of the picture you take once the pressure is off, when the hard part is done and the only thing left to decide is who stands where.',
      storyDraft: true,
    },
    {
      event: 'Nav Nirman',
      slug: 'nav-nirman',
      detail: 'PetGuide AI',
      result: 'Winner',
      rank: 0,
      photo: { w: 960, h: 428, widths: [480, 960] },
      alt: 'Team receiving a trophy at Nav Nirman, beside a hand-made Department of AIML poster.',
      rows: [
        ['Entry', 'PetGuide AI'],
        ['Poster', 'Department of AIML, Innovation & Entrepreneurship Cell'],
      ],
      story:
        'The best detail is the poster: \u201cDepartment of AIML\u201d in hand-cut letters, a paper lightbulb, and Nav Nirman written across it. It is proudly home-made. The entry was PetGuide AI, pet health triage that runs on your own device, for the worried owner at midnight. The trophy changes hands in a computer lab with the lab rules still taped to the wall behind. Glamorous? No. But new things are rarely built in glamorous rooms.',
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
    team: true,
    tags: ['Computer vision', 'Climate'],
  },
  {
    name: 'News Intelligence',
    uses: ['Python', 'Scikit-learn', 'React', 'TypeScript'],
    blurb: 'Live headlines from about 900 publisher feeds in 14 languages, grouped into stories, with topic and region filters. No server and no API key.',
    repo: 'https://github.com/Rishi-466/tech-news-intelligence',
    live: 'https://news.rishikas.cv',
    team: false,
    tags: ['News', 'Open data'],
  },
  {
    name: 'Evidence Travel Planner',
    uses: ['Python'],
    blurb: 'Command-line day planner for Hyderabad on open data: hard filters, a constraint solver and an independent validator. Nothing checked in the field yet.',
    repo: 'https://github.com/Rishi-466/evidence-travel-planner',
    team: false,
    tags: ['Planning', 'Open data'],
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

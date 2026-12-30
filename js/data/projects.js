// Project content. Sources: each project's GitHub README, the live apps and
// the CSE400C capstone. No metrics are added beyond what those state.

export const featured = {
  id: 'air-quality',
  index: '04',
  title: 'Air Quality Prediction using Machine Learning & AI',
  shortTitle: 'Air Quality Prediction',
  kicker: 'Research · CSE400C capstone · IoT + ML · Live app',
  lede: 'A low-cost IoT sensor node, 62,188 real readings from Dhaka, and a Random Forest that predicts the US EPA Air Quality Index. The trained forest is exported to JSON and runs inside a real-time web dashboard, with no server and no API key.',
  facts: [
    {
      label: 'Problem',
      text: 'Dhaka is one of the most polluted cities on Earth, and official monitoring stations are few and far between. People need a simple, live answer to "is the air safe right now?"',
    },
    {
      label: 'Data',
      text: '62,188 rows logged on 3–4 December 2025 in Badda and Aftabnagar, Dhaka, by a sensor node (PMSA003, MQ-7, MQ-131, MEMS NO₂, DHT22). Seven features: temperature, humidity, PM2.5, PM10, NO₂, O₃ and CO.',
    },
    {
      label: 'Model',
      text: 'A scikit-learn Random Forest (40 trees) learns the US EPA AQI from the raw readings, compared against LightGBM, KNN and SVM. PM2.5 carries 0.968 of the feature importance, matching Dhaka\'s reality.',
    },
    {
      label: 'Evaluation',
      text: 'Headline score is a time-ordered hold-out: R² 0.9933, RMSE 3.41 on 12,438 unseen rows. A random split scores 0.9998, but near-duplicate rows leak across it, so it is reported only as a comparison.',
    },
    {
      label: 'Delivery',
      text: 'One HTML file: animated AQI gauge, live Open-Meteo data, IoT sensor mode, 24-hour forecast, health advice and an English / বাংলা toggle. The browser forest matches scikit-learn to within 0.0002 AQI.',
    },
  ],
  role: 'Team of three · CSE400C Capstone, East West University · Supervised by Dr. Tania Sultana',
  tags: ['Python', 'scikit-learn', 'Random Forest', 'LightGBM', 'IoT sensors', 'JavaScript', 'Chart.js', 'US EPA AQI'],
  image: { src: 'assets/img/projects/air-quality.webp', width: 800, height: 500, alt: 'Air quality dashboard with an AQI gauge reading Unhealthy, a Random Forest check and cards for each pollutant' },
  url: 'airqualitypredictionapp.netlify.app',
  // from the text of this entry; shown in the case-study row
  highlights: [
    { value: 'R² 0.9933', label: 'time-ordered hold-out' },
    { value: '62,188', label: 'sensor readings' },
  ],
  links: [
    { label: 'Live app', href: 'https://airqualitypredictionapp.netlify.app/', icon: 'arrow-up-right' },
    { label: 'Source', href: 'https://github.com/Majortarif/Air-Quality-Prediction-using-Machine-Learning-and-AI', icon: 'github' },
    { label: 'Report & files', href: 'https://drive.google.com/drive/folders/10eSsJFSNciL62RBukbYIgn-VzT1FQ4fR', icon: 'folder' },
  ],
  // Drives the pipeline diagram.
  pipeline: {
    inputs: ['Temp', 'Humidity', 'PM2.5', 'PM10', 'NO₂', 'O₃', 'CO'],
    prep: 'EPA AQI labels',
    models: ['Random Forest', 'LightGBM', 'KNN', 'SVM'],
    short: ['RF', 'LGBM', 'KNN', 'SVM'],
    explain: 'JSON',
    output: 'Live app',
  },
}

// In the order of the CV. The featured case study (04) sits between the two halves.
export const builds = [
  {
    id: 'resqnet',
    index: '01',
    title: 'ResQNet',
    kicker: 'Flood rescue platform · Hackathon · Team Lead · Dec 2026',
    summary: 'A Bangla-first flood rescue app for Bangladesh, built in 36 hours at YSSE INNOVATION 1.0, where I led a 5-member team. Every SOS lands on one map with the most urgent case first, and it still works when the internet is gone.',
    features: [
      'SOS from all 64 districts with no login; with no signal, a boat\'s phone scans the QR code and carries the SOS until it finds internet',
      'Explainable priority score, and a person approves every rescue team before it is sent',
      'In 20 simulated floods, severe cases waited 44% less than with first come, first served',
      'Three role panels (user, volunteer, admin) with the role checked on the server and in the database',
      '427 automated tests, and none of 1,000 reports sent at once to the live server was lost',
    ],
    tags: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Leaflet', 'Gemini API', 'Offline-first', 'Vercel'],
    image: { src: 'assets/img/projects/resqnet.webp', width: 1000, height: 562, alt: 'ResQNet control room in the Drill: cases sorted by priority, a map of Feni and a suggested boat that a person approves' },
    url: 'resqnet-bd.vercel.app',
    links: [
      { label: 'Try the Drill (practice mode)', href: 'https://resqnet-bd.vercel.app/drill', icon: 'arrow-up-right' },
      { label: 'Test results', href: 'https://resqnet-bd.vercel.app/results', icon: 'activity' },
      { label: 'Source', href: 'https://github.com/tariful-hoque-dev/group5-ysse-innovation', icon: 'github' },
    ],
  },
  {
    id: 'jachai',
    index: '02',
    title: 'Jachai (যাচাই)',
    shortTitle: 'Jachai',
    kicker: 'AI fact-checking platform · Nov 2026 – Present',
    summary: 'A Bangla and English fact-checking hub that I built, tested and secured during my YSSE internship. The AI gives a first opinion with its evidence, and a person always makes the final verdict.',
    features: [
      'AI Claim Analyzer on the Gemini API: label, reasons and red flags, with the key kept on the server',
      'RAG checker that answers only from 89 stored documents and cites a source, or says there is none',
      'Two TF-IDF and Logistic Regression models that run in the browser: 91% on unseen full Bangla articles, about 68% on new short claims',
      'Assessed against the OWASP LLM Top 10: 15 risks recorded, all 4 rated High fixed and retested',
      '34 bugs found and fixed in my own SQA round; 126 automated tests run in GitHub Actions',
    ],
    tags: ['JavaScript', 'Node.js', 'Gemini API', 'RAG', 'scikit-learn', 'Vercel Functions', 'GitHub Actions', 'Playwright'],
    image: { src: 'assets/img/projects/jachai.webp', width: 1000, height: 562, alt: 'Jachai verification dashboard with claim counts, an AI Claim Analyzer box and a verdict share chart' },
    url: 'jachai-fact-check.vercel.app',
    links: [
      { label: 'Live app', href: 'https://jachai-fact-check.vercel.app/', icon: 'arrow-up-right' },
      { label: 'RAG checker', href: 'https://jachai-fact-check.vercel.app/#/rag', icon: 'arrow-up-right' },
      { label: 'Source', href: 'https://github.com/LCTarif/jachai-ai-fake-news-hub', icon: 'github' },
    ],
  },
  {
    id: 'messmate',
    index: '03',
    title: 'MessMate BD',
    kicker: 'Full-stack platform · Multi-tenant PWA · 2026',
    summary: 'A multi-tenant, Bangla-first platform for Dhaka\'s bachelor messes: meal ordering, a prepaid wallet, bill splitting and month closing, plus housing, a roommate finder and a safety module with SOS and check-ins.',
    features: [
      '66 pages and 4 user roles in Bangla and English, installable on any phone as a PWA',
      '56-table PostgreSQL schema with Row Level Security on every table',
      'Append-only money ledger: every balance change runs through role-checked database functions',
      '279 automated SQL tests for tenant isolation and business rules, run in GitHub Actions CI',
      'Live on Netlify with Google OAuth and custom SMTP email',
    ],
    tags: ['Next.js 16', 'React 19', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS', 'shadcn/ui', 'PWA', 'Netlify'],
    image: { src: 'assets/img/projects/messmate.webp', width: 800, height: 500, alt: 'MessMate BD home page with the headline Every bachelor account, in one app, beside a phone showing balance and meals' },
    url: 'messmate-bd.netlify.app',
    links: [
      { label: 'Live demo', href: 'https://messmate-bd.netlify.app/', icon: 'arrow-up-right' },
      { label: 'Source', href: 'https://github.com/Majortarif/messmate-bd', icon: 'github' },
    ],
  },
  {
    id: 'agricycle',
    index: '05',
    title: 'AgriCycle',
    kicker: 'AgriTech PWA · Sociopreneurs 5.0 finalist · 2026',
    summary: 'An offline-first, Bangla-first web app for smallholder farmers in Bangladesh: sell crops directly to buyers without middlemen, earn from crop waste instead of burning it, and get rewarded for green farming.',
    features: [
      'Farmer–buyer marketplace with listings, search, filters, order tracking and a "you earned more than the middleman" badge',
      'Waste-recycling matcher that ranks partner units by distance (haversine, optional GPS) and estimates CO₂ saved',
      'Rule-based Krishi advisor covering 43 topics, built so a real LLM can be plugged in later',
      'Reached the final round of the YSSE Sociopreneurs Challenge 5.0 as a business idea',
      'Installable PWA with a service worker, 64 districts, Bangla + English and farmer, buyer and admin roles',
    ],
    tags: ['JavaScript', 'PWA', 'Service Worker', 'Chart.js', 'i18n (বাংলা / EN)', 'Netlify'],
    image: { src: 'assets/img/projects/agricycle.webp', width: 800, height: 500, alt: 'Four AgriCycle phone screens in Bangla: home, marketplace, waste matcher and the advisor chat' },
    url: 'greencycle-farm.netlify.app',
    // from the text of this entry; shown in the case-study row
    highlights: [
      { value: '64', label: 'districts' },
      { value: '43', label: 'advisor topics' },
    ],
    links: [
      { label: 'Live demo', href: 'https://greencycle-farm.netlify.app/', icon: 'arrow-up-right' },
      { label: 'Source', href: 'https://github.com/Majortarif/AgriCycle', icon: 'github' },
    ],
  },
  {
    id: 'tourbuzz',
    index: '06',
    title: 'TourBuzz BD',
    kicker: 'Group travel platform · Full-stack · Dec 2026',
    summary: 'A travel platform for group trips in Bangladesh: confirm who is really coming, plan the days, split the money fairly and keep families informed along the way.',
    features: [
      'All 64 districts and 289 places on a map, with a source link for each place',
      'Trip room with itinerary, votes, group chat, booking records and a shared-expense ledger',
      'Safety tools: SOS, live location for a set time and private links for guardians without an account',
      '78-table PostgreSQL schema with Row Level Security',
      '575 automated tests run in CI, and saved trip pages open offline',
    ],
    tags: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Leaflet', 'PWA', 'Vercel'],
    image: { src: 'assets/img/projects/tourbuzz.webp', width: 1000, height: 562, alt: 'TourBuzz BD home page with the headline Your next adventure starts together and cards for Sajek Valley, Cox\'s Bazar and Sylhet' },
    url: 'tourbuzz-bd-five.vercel.app',
    // from the text of this entry; shown in the case-study row
    highlights: [
      { value: '575', label: 'automated tests' },
      { value: '78', label: 'database tables' },
    ],
    links: [
      { label: 'Live app', href: 'https://tourbuzz-bd-five.vercel.app/', icon: 'arrow-up-right' },
      { label: 'Source', href: 'https://github.com/LCTarif/tourbuzz-bd', icon: 'github' },
    ],
  },
  {
    id: 'beporowa',
    index: '07',
    title: 'Beporowa (বেপরোয়া)',
    shortTitle: 'Beporowa',
    kicker: '3D browser game · Bangla-first · 2026',
    summary: 'An open-world street racer that runs in the browser: a fictional monsoon megacity with police pursuits, street races, a working garage and a Bangla radio DJ who reacts to how you drive.',
    features: [
      'Three districts, ten original cars, police pursuits, a full day-night cycle, monsoon floods and load-shedding',
      'Three.js and WebGL2 rendering with Rapier physics and quality presets from Low to Ultra',
      'Original adaptive music and radio generated live with the Web Audio API',
      'Ghost races, daily challenges and online leaderboards on Netlify Functions and Blobs',
      '279 automated tests with Vitest, plus colour-vision, subtitle and key-remapping settings',
    ],
    tags: ['TypeScript', 'Three.js', 'WebGL2', 'Rapier physics', 'Web Audio', 'Vite', 'Vitest', 'Netlify Functions'],
    image: { src: 'assets/img/projects/beporowa.webp', width: 800, height: 500, alt: 'Beporowa gameplay: a red car chased by police down a wet neon street at night, with Bangla text on screen' },
    url: 'beporowa.netlify.app',
    // from the text of this entry; shown in the case-study row
    highlights: [
      { value: '279', label: 'automated tests' },
      { value: '10', label: 'original cars' },
    ],
    links: [
      { label: 'Play the game', href: 'https://beporowa.netlify.app/', icon: 'arrow-up-right' },
      { label: 'Source', href: 'https://github.com/LCTarif/beporowa', icon: 'github' },
    ],
  },
]

export const moreWork = [
  {
    id: 'phonebook',
    title: 'Digital Phonebook 2026',
    shortTitle: 'Digital Phonebook',
    kicker: 'C · Console application',
    summary: 'My 2022 C console project, rebuilt in 2026 with proper fixes: full contact CRUD, search across six fields, blocking, favourites, statistics and export to a readable text file, with a colourised UI.',
    tags: ['C', 'File I/O', 'Code::Blocks · MinGW GCC'],
    visual: 'terminal',
    terminalTitle: 'phonebook.exe',
    // Real menu output of phonebook.c (showTitle + showOptions)
    terminal: [
      '=================================================',
      '      DIGITAL PHONEBOOK -- 2026 EDITION',
      '=================================================',
      '',
      ' 1. Create new contact',
      ' 2. View all contacts',
      ' 3. Edit contact',
      ' 4. Find contact',
      ' 5. Remove contact',
      ' 6. Block contact',
      ' 7. View blocked contacts',
      ' 8. Mark / unmark favorite',
      ' 9. View favorite contacts',
      '10. Contact statistics',
      '11. Export contacts to file',
      '12. Exit',
      '',
      'Select your option: ',
    ],
    links: [
      { label: 'Source', href: 'https://github.com/Majortarif/Digital_phone_book', icon: 'github' },
    ],
  },
  {
    id: 'ai-ads',
    title: 'AI-Powered Short Advertisement Creation',
    shortTitle: 'AI Ad Creation',
    kicker: 'Generative AI · Digital marketing',
    summary: 'Short-form promotional ads and creative ad concepts produced with AI-based generative content tools, exploring how AI-assisted workflows can make advertising faster and more creative.',
    tags: ['Generative AI', 'Advertising', 'Creative content'],
    visual: 'flow',
    // From the CV: ad concepts, made with generative tools, delivered as short-form ads
    flow: ['Creative ad concepts', 'AI-based generative content tools', 'Short-form promotional ads'],
    links: [
      { label: 'Project files', href: 'https://drive.google.com/drive/folders/1sht8pv4eu30iUAAp8_G1_nMwnoIfspnC', icon: 'folder' },
    ],
  },
]

/** Every project by id, used by the skills "evidence" links. */
export const projectIndex = Object.fromEntries(
  [...builds, featured, ...moreWork].map((p) => [p.id, p.shortTitle || p.title]),
)

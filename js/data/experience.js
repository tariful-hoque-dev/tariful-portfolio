// Experience timeline. Sources: LinkedIn (Experience + Volunteering), the
// internship portfolio, the CSE400C capstone and the GitHub repositories.

const INTERNSHIP = 'https://tariful-internship-portfolio.vercel.app/'

export const experience = [
  {
    period: 'Sep 2026 – Present',
    type: 'Internship',
    current: true,
    title: 'IT Intern, AI Integration & Cybersecurity Wing',
    org: 'Youth School for Social Entrepreneurs (YSSE) · Remote',
    summary: 'I build, test and secure AI features, and I write up every result. The main product is Jachai, a live Bangla and English fact-checking platform that began as a spreadsheet of 63 claims and now has an AI analyzer, a RAG checker and its own machine learning models. In every version the AI suggests and a person decides.',
    stats: [
      { value: '13', label: 'hands-on assignments built, each with its evidence' },
      { value: '96', label: 'activities logged in 13 weeks' },
      { value: '34 / 34', label: 'bugs from my own SQA round fixed and retested' },
      { value: 'Oct 2026', label: 'Intern of the Month, IT Department' },
    ],
    portal: {
      kicker: 'See all of it directly',
      title: 'Internship Portfolio',
      text: 'The full record in one place: 13 weeks of work, every assignment with screenshots, reports and test results, the hackathon, the business pitch and the certificates.',
      href: INTERNSHIP,
      url: 'tariful-internship-portfolio.vercel.app',
    },
    links: [
      { label: 'Week-by-week journey', href: `${INTERNSHIP}#journey`, icon: 'arrow-up-right' },
      { label: 'All 13 assignments', href: `${INTERNSHIP}#assignment`, icon: 'arrow-up-right' },
      { label: 'Hackathon', href: `${INTERNSHIP}#hackathon`, icon: 'arrow-up-right' },
      { label: 'Certificates', href: `${INTERNSHIP}#certificates`, icon: 'arrow-up-right' },
      { label: 'Jachai, live', href: 'https://jachai-fact-check.vercel.app/', icon: 'arrow-up-right' },
    ],
    points: [],
    areasTitle: 'What I work on',
    areas: [
      {
        icon: 'terminal',
        title: 'AI engineering',
        points: [
          'Connected the Gemini API through server functions, with the key on the server, rate limits and strict JSON answers',
          'Built a RAG checker over 89 documents that cites its source, or says there is none',
          'Trained two TF-IDF and Logistic Regression models that run in the browser: 91% on unseen full Bangla articles, about 68% on new short claims',
        ],
      },
      {
        icon: 'shield',
        title: 'Security',
        points: [
          'Assessed Jachai against the OWASP LLM Top 10: 15 risks recorded, all 4 rated High fixed and retested on the live site',
          'Tried 10 prompt injections against it, and all 10 were blocked',
          'Scanned with OWASP ZAP and added the missing security headers',
        ],
      },
      {
        icon: 'activity',
        title: 'Quality and testing',
        points: [
          'Test with Postman, Newman, Playwright, k6, Lighthouse and axe-core; 126 automated tests run in GitHub Actions',
          'Found 34 bugs in Jachai, fixed all of them and passed 35 of 35 retests',
          'Tested the YSSE Alumni Directory in an SQA team; the merged report lists 25 bugs',
        ],
      },
      {
        icon: 'presentation',
        title: 'Reports and teamwork',
        points: [
          'Write a full report for each main assignment: method, evidence, results and limits',
          'Build and present the wing\'s weekly update deck in department meetings',
          'Set up claim databases, forms and dashboards in Google Sheets, Apps Script and Data Studio',
        ],
      },
    ],
    workTitle: 'Assignments, one by one. Open any of them for the full write-up',
    work: [
      { code: 'A01', title: 'AI Concepts & Token Cost', text: 'Measured how the same prompt costs more in Bangla than in English: 647 vs 360 tokens.' },
      { code: 'A02', title: 'AI Tool Exploration', text: 'Scored five AI assistants on seven criteria, with budget checks and a retest.' },
      { code: 'A03', title: 'AI + Cybersecurity Basics', text: '11 ranked risks, a 34-item security checklist and a 12-test plan for a recruitment portal.' },
      { code: 'A04', title: 'Prompt Engineering', text: 'Seven prompts tested on 15 reviews against an answer key and a 30-point rubric.' },
      { code: 'A05', title: 'AI Fake News Hub', text: 'The first version of Jachai: 63 claims investigated, with citation and bias checks.' },
      { code: 'A06', title: 'AI + Human Fact-Checking', text: '50 claims from five real news articles checked against 41 sources and 101 evidence records.' },
      { code: 'A07', title: 'AI Classification + Human Review', text: '30 items classified by three AI tools, then reviewed by a person, with an audit trail and 22 test cases.' },
      { code: 'A08', title: 'Testing Tools', text: 'Postman, Playwright, k6 and OWASP ZAP on my own site: 75 API checks and 92 browser tests passed after the fixes.' },
      { code: 'A09', title: 'SQA & Bug Tracking', text: 'Tested the YSSE Alumni Directory for function, interface, speed and security, and tracked each bug.' },
      { code: 'A10', title: 'AI API Integration', text: 'Added the Gemini-based AI Claim Analyzer to Jachai; 91 of 91 Postman checks passed.' },
      { code: 'A11', title: 'RAG Evidence Checker', text: 'Embeddings and vector search over 89 documents, tried with 21 live tests.' },
      { code: 'A12', title: 'AI Security Assessment', text: '15 risks scored and ranked, then all 4 High risks fixed on the live site.' },
      { code: 'A13', title: 'ML Fake News Detection', text: 'A Bangla and an English model tested on 40 real and 46 stress cases, with their weak spots written down.' },
    ].map((w) => ({ ...w, href: `${INTERNSHIP}#a${Number(w.code.slice(1))}` })),
    tags: ['Gemini API', 'RAG', 'scikit-learn', 'Node.js', 'OWASP LLM Top 10', 'OWASP ZAP', 'Playwright', 'Postman', 'k6', 'GitHub Actions', 'Google Apps Script', 'Technical writing'],
  },
  {
    period: '23 – 25 Dec 2026',
    type: 'Hackathon',
    title: 'Team Lead, AI Integration & Cybersecurity',
    org: 'Team Unbeatable (Group 5) · YSSE INNOVATION 1.0',
    summary: 'Led five people from the problem statement to a live product in a 36-hour build. The problem was DisasterTech for Bangladesh; our answer was ResQNet, a flood rescue app that keeps working when the network does not.',
    stats: [
      { value: '36 h', label: 'from the question to a live app' },
      { value: '5', label: 'people in the team' },
      { value: '427', label: 'automated tests' },
      { value: '44%', label: 'less waiting for severe cases in 20 simulated floods' },
    ],
    links: [
      { label: 'Try the Drill', href: 'https://resqnet-bd.vercel.app/drill', icon: 'arrow-up-right' },
      { label: 'Slides and story', href: `${INTERNSHIP}#hackathon`, icon: 'presentation' },
      { label: 'Source', href: 'https://github.com/tariful-hoque-dev/group5-ysse-innovation', icon: 'github' },
    ],
    points: [
      'Set the plan and the roles, and kept one rule in every screen: the system suggests, a person approves each rescue team',
      'Designed for no signal: an SOS can leave by internet, by SMS or as a QR code carried on a boat\'s phone',
      'Loaded the live server with 1,000 made-up reports at once; none was lost',
      'Presented the product with a live demo, the test numbers and its honest limits',
    ],
    tags: ['Leadership', 'Next.js', 'TypeScript', 'Supabase', 'Leaflet', 'Gemini API', 'Offline-first'],
  },
  {
    period: 'Oct – Dec 2026',
    type: 'Self-directed',
    title: 'Full-stack product engineer',
    org: 'Independent projects',
    summary: 'Designed, built, tested and shipped products end to end: the problem, the interface, the database, the tests and the release.',
    points: [
      'TourBuzz BD: a group travel platform with a 78-table schema, Row Level Security, 575 automated tests in CI and all 64 districts of Bangladesh',
      'MessMate BD: a multi-tenant platform for bachelor messes with 56 tables, an append-only money ledger, four roles and 279 SQL tests',
      'Beporowa: a Bangla-first 3D street racer in the browser with real-time physics, generated city chunks and 279 automated tests',
      'AgriCycle: an offline-first Bangla PWA for farmers, taken to the final round of the YSSE Sociopreneurs Challenge 5.0',
      'Every product has public source code, a live link and a README that states its limits',
    ],
    tags: ['TypeScript', 'Next.js', 'Supabase', 'PostgreSQL', 'Three.js', 'PWA', 'CI/CD', 'UI/UX'],
  },
  {
    period: '2025',
    type: 'Academic research',
    title: 'Capstone research team member',
    org: 'East West University · CSE400C',
    summary: 'Three-person capstone on real-time air-quality prediction for Dhaka, supervised by Dr. Tania Sultana, Department of Computer Science and Engineering.',
    points: [
      'Collected 62,188 readings with a low-cost IoT sensor node in Badda and Aftabnagar',
      'Trained a Random Forest on the US EPA AQI and compared it with LightGBM, KNN and SVM, reporting an honest time-ordered score (R² 0.9933)',
      'Shipped the model inside a live web dashboard where prediction runs on the user\'s device',
    ],
    tags: ['Machine Learning', 'IoT', 'Data Analysis', 'Python'],
  },
  {
    period: '2 years each',
    type: 'Volunteering',
    title: 'Club volunteer',
    org: 'Three campus clubs, East West University',
    summary: 'Two years each with three clubs, organizing technical events and supporting workshops, runs and outreach.',
    points: [],
    tags: [],
    roles: [
      { org: 'EWU Robotics Club', text: 'Assisted in organizing technical events and managing team logistics.' },
      { org: 'Science Club', text: 'Contributed to promoting scientific innovation and to event coordination.' },
      { org: 'Telecommunication Club', text: 'Participated in workshops and managed communication-based project outreach.' },
    ],
  },
]

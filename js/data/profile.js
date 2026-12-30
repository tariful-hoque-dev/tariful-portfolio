// Personal details and About-section content.
// Sources: CV (2026), LinkedIn, GitHub repositories, CSE400C capstone.

export const profile = {
  name: 'Tariful Hoque',
  role: 'AI Engineer & Full-Stack Developer | RAG, ML, Prompt Engineering & AI Integration | Frontend, Backend & Database | AI UI/UX & SQA | Building Real-World Solutions | YSSE | CSE Graduate (East West University)',
  headline: 'CSE Graduate · IT Intern @ YSSE · AI & Cybersecurity',
  location: 'Dhaka, Bangladesh',
  university: 'East West University',
  degree: 'B.Sc. in Computer Science & Engineering',
  email: 'tarifulhoque347@gmail.com',
  phones: ['+880 1410-557842', '+880 1725-578425'],
  cv: 'assets/cv/Tariful_Hoque_CV.pdf?v=2',
  // Contact form: messages go straight to the inbox through my own Google
  // Apps Script (scripts/contact-form.gs), the ".../exec" web app URL. While
  // it is empty the form opens the visitor's email app instead.
  formEndpoint: 'https://script.google.com/macros/s/AKfycbzRveDC-NY3A4zEZsiVGIFOosYkBQ1NaTvz8dJ6-Vfvu6YQpXD8iYv6GuR4ztMUzzzlGQ/exec',
  portrait: 'assets/img/portrait.webp',
  links: {
    linkedin: 'https://www.linkedin.com/in/tariful-hoque-582321259/',
    github: 'https://github.com/Majortarif',
    githubProjects: 'https://github.com/LCTarif',
    githubTeam: 'https://github.com/tariful-hoque-dev',
    internship: 'https://tariful-internship-portfolio.vercel.app/',
  },
  languages: [
    { name: 'Bengali', level: 'Native' },
    { name: 'English', level: 'Professional working proficiency' },
  ],
}

export const about = {
  story: [
    'I am a Computer Science graduate from East West University who builds AI-driven full-stack web applications, with a strong base in Machine Learning and Data Analysis. I enjoy turning data and technology into practical solutions for real-world problems.',
    'My thesis, Air Quality Prediction using ML & AI, involved building predictive models and making their results interpretable with SHAP, LIME, partial dependence plots (PDP) and permutation-based analysis. Beyond AI and data, I am exploring UI/UX design and digital marketing, and how user experience and communication make digital products better.',
    'In the last months I shipped Jachai, a fact-checking platform with an AI analyzer, a RAG checker and my own ML models, TourBuzz BD, MessMate BD and the 3D game Beporowa. I also led a 5-member team that built ResQNet, a flood rescue app, in a 36-hour hackathon, all alongside my IT internship at YSSE. I am open to Full-Stack, AI Integration and Software Development roles where I can turn ideas and data into deployed, tested products.',
  ],

  // "From problem definition and data understanding through model building,
  // interpretation of results, and prototype delivery" (CV summary)
  process: [
    { title: 'Define', text: 'Frame the real problem and what a useful answer looks like.' },
    { title: 'Understand the data', text: 'Collect, explore, clean and prepare the data before modelling.' },
    { title: 'Model', text: 'Build and compare candidate models or retrieval pipelines.' },
    { title: 'Evaluate', text: 'Test honestly: time-ordered splits, unseen data, retests and written limits.' },
    { title: 'Deliver', text: 'Ship a live app people can actually use, then test, secure and improve it.' },
  ],

  // "Core interests", from the profile intro the owner wrote (2026-10-20)
  focus: [
    'AI-driven full-stack development',
    'Machine Learning & Artificial Intelligence',
    'Data analysis & data-driven solutions',
    'Explainable AI (XAI)',
    'RAG and LLM applications',
    'AI security and software testing',
    'UI/UX design',
  ],

  // Real numbers only: all from the project READMEs.
  numbers: [
    { value: 62, suffix: 'K+', label: 'IoT sensor readings in the capstone dataset' },
    { value: 134, suffix: '', label: 'database tables designed for MessMate BD and TourBuzz BD' },
    { value: 7, suffix: '', label: 'products live on the web, each with public code' },
    { value: 1686, suffix: '', label: 'automated tests across ResQNet, Jachai, MessMate BD, TourBuzz BD and Beporowa' },
  ],

  beyond: [
    { title: 'UI/UX design', text: 'Interfaces and flows designed in Figma.' },
    { title: 'AI-assisted content', text: 'Short-form ads and campaign concepts made with generative tools.' },
    { title: 'Presenting', text: 'Weekly update decks for the YSSE AI & Cybersecurity wing.' },
  ],

  // Typed line by line in the About terminal card.
  terminal: [
    { cmd: 'whoami', out: 'tariful-hoque · CSE graduate, East West University' },
    { cmd: 'cat role.txt', out: 'IT Intern · AI Integration & Cybersecurity · YSSE' },
    { cmd: 'ls ./stack', out: 'typescript  next.js  supabase  python  gemini-api  rag' },
    { cmd: 'git log --oneline -1', out: 'feat: ship ResQNet, Jachai + TourBuzz BD' },
    { cmd: 'echo $STATUS', out: 'open to full-stack & AI roles · Dhaka, Bangladesh' },
  ],
}

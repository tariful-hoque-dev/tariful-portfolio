// Personal details and About-section content.
// Sources: CV (2026), LinkedIn, GitHub repositories, CSE400C capstone.

export const profile = {
  name: 'Tariful Hoque',
  role: 'AI-Driven Full-Stack Developer · Machine Learning & AI · UI/UX',
  headline: 'CSE Graduate · IT Intern @ YSSE · AI & Cybersecurity',
  location: 'Dhaka, Bangladesh',
  university: 'East West University',
  degree: 'B.Sc. in Computer Science & Engineering',
  email: 'tarifulhoque347@gmail.com',
  phone: '+880 1410-557842',
  cv: 'assets/cv/Tariful_Hoque_CV.pdf',
  // Contact form endpoint, e.g. 'https://formspree.io/f/abcdwxyz'. Leave empty
  // and the form opens the visitor's email app instead.
  formEndpoint: '',
  portrait: 'assets/img/portrait.webp',
  links: {
    linkedin: 'https://www.linkedin.com/in/tariful-hoque-582321259/',
    github: 'https://github.com/Majortarif',
    githubGames: 'https://github.com/LCTarif',
    internship: 'https://internshipportfoloi1.netlify.app/',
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
    'Recently I shipped MessMate BD, a multi-tenant platform for bachelor messes, and Beporowa, a Bangla-first 3D browser game, alongside my IT internship at YSSE, where I was named Intern of the Month for October 2026. I am open to Full-Stack, AI Integration and Software Development roles where I can turn ideas and data into deployed, user-focused products.',
  ],

  // "From problem definition and data understanding through model building,
  // interpretation of results, and prototype delivery" (CV summary)
  process: [
    { title: 'Define', text: 'Frame the real problem and what a useful answer looks like.' },
    { title: 'Understand the data', text: 'Collect, explore, clean and prepare the data before modelling.' },
    { title: 'Model', text: 'Build and compare candidate models or retrieval pipelines.' },
    { title: 'Evaluate', text: 'Test honestly: time-ordered splits, golden sets, guardrails.' },
    { title: 'Deliver', text: 'Ship a live app or service people can actually use.' },
  ],

  // "Core interests", from the profile intro the owner wrote (2026-10-20)
  focus: [
    'AI-driven full-stack development',
    'Machine Learning & Artificial Intelligence',
    'Data analysis & data-driven solutions',
    'Explainable AI (XAI)',
    'Python & data technologies',
    'UI/UX design',
  ],

  // Real numbers only: all from the project READMEs.
  numbers: [
    { value: 62, suffix: 'K+', label: 'IoT sensor readings in the capstone dataset' },
    { value: 7, suffix: '', label: 'environmental features modelled' },
    { value: 7, suffix: '', label: 'live apps deployed on the web' },
    { value: 664, suffix: '', label: 'automated tests across MessMate BD, Beporowa and DocuSense' },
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
    { cmd: 'ls ./stack', out: 'typescript  next.js  supabase  python  fastapi  three.js' },
    { cmd: 'git log --oneline -1', out: 'feat: ship MessMate BD + Beporowa' },
    { cmd: 'echo $STATUS', out: 'open to full-stack & AI roles · Dhaka, Bangladesh' },
  ],
}

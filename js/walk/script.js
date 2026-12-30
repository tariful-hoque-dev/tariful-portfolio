import { gallery, milestones } from '../data/achievements.js'
import { formatKm, formatPace, formatTime, paceOf, races } from '../data/cocurricular.js'
import { education } from '../data/education.js'
import { experience } from '../data/experience.js'
import { about, profile } from '../data/profile.js'
import { builds, featured } from '../data/projects.js'
import { skillGroups } from '../data/skills.js'

// The walk: what Tarif says at each beat, and the cards that open from the
// lanterns. All facts come from the same data files as the classic portfolio.

const build = Object.fromEntries(builds.map((b) => [b.id, b]))
const liveLink = (p) => p.links.find((l) => l.icon === 'arrow-up-right')?.href || p.links[0]?.href

const projectCard = (p) => ({
  label: p.title.replace(/ \(.*\)$/, ''),
  eyebrow: 'Project',
  title: p.title,
  meta: p.kicker,
  text: p.summary,
  points: p.features.slice(0, 3),
  image: p.image?.src,
  href: liveLink(p),
  more: `index.html#project-${p.id}`,
})

const [ysse, ...otherRoles] = experience
const skillCards = ['fullstack', 'ml', 'testing', 'security', 'code'].map((id) => skillGroups.find((g) => g.id === id))
// one fact from each area of the internship
const yssePoints = ysse.areas.slice(0, 3).map((a) => a.points[0])

export const chapters = [
  {
    id: 'welcome',
    label: 'Welcome',
    eyebrow: 'Welcome',
    title: profile.name,
    lede: 'AI engineer and full-stack developer. Come for a walk.',
    until: [2, -16],
    beats: [
      { text: "Hey, I'm Tarif. Glad you found this place.", gesture: 'wave', cam: 'front' },
      { text: "Let's take a walk. I'll show you what I build, and how I got here.", gesture: 'open', cam: 'three' },
    ],
    cards: [],
  },
  {
    id: 'about',
    label: 'About',
    eyebrow: '01 / About',
    title: 'Who I am',
    lede: 'CSE graduate, builder, and always learning.',
    until: [-9, -52],
    beats: [
      { text: "I'm a CSE graduate from East West University, based in Dhaka.", gesture: 'chest', cam: 'back' },
      { text: 'I build AI-driven full-stack apps, and I care most about work that real people can use.', gesture: 'open', cam: 'three' },
    ],
    cards: [
      { label: 'About me', eyebrow: 'About', title: profile.name, meta: profile.headline, text: about.story[0], more: 'index.html#about' },
      {
        label: 'Education',
        eyebrow: 'Education',
        title: education[0].degree,
        meta: `${education[0].institution} · ${education[0].place}`,
        points: education.map((e) => `${e.level}: ${e.result.label} ${e.result.value} / ${e.result.scale}`),
        more: 'index.html#education',
      },
    ],
  },
  {
    id: 'skills',
    label: 'Skills',
    eyebrow: '02 / Skills',
    title: 'What I carry',
    lede: 'The tools behind the work, each one used on real work.',
    until: [-10, -88],
    beats: [
      { text: "Every trail needs the right gear. Here's mine.", gesture: 'open', cam: 'side' },
      { text: 'Next.js, TypeScript and Supabase for the product side.', gesture: 'beat', cam: 'three' },
      { text: 'Python, machine learning and LLMs when the problem needs a model.', say: 'Python, machine learning and language models, when the problem needs a model.', gesture: 'point', cam: 'front' },
      { text: 'And before I call it done, I test it and I try to break it.', gesture: 'open', cam: 'three' },
    ],
    cards: skillCards.map((g) => ({
      label: g.title,
      eyebrow: 'Skills',
      title: g.title,
      meta: g.note,
      points: g.skills.slice(0, 6).map((s) => s.name),
      more: 'index.html#skills',
    })),
  },
  {
    id: 'experience',
    label: 'Experience',
    eyebrow: '03 / Experience',
    title: 'Where I have worked',
    lede: 'An internship, a team I led, and products I shipped.',
    until: [5, -162],
    beats: [
      { text: 'This bridge is where study turned into real work.', gesture: 'beat', cam: 'side' },
      { text: "I'm an IT Intern at YSSE. I build AI features there, and then I test and secure them.", gesture: 'chest', cam: 'deck' },
      { text: 'In October, they named me Intern of the Month.', gesture: 'open', cam: 'front' },
      { text: 'In December I led a team of five. We built a flood rescue app in 36 hours.', say: 'In December I led a team of five. We built a flood rescue app in thirty six hours.', gesture: 'point', cam: 'three' },
    ],
    cards: [
      {
        label: 'YSSE Internship',
        eyebrow: ysse.type,
        title: ysse.title,
        meta: `${ysse.org} · ${ysse.period}`,
        points: yssePoints,
        href: ysse.portal.href,
        hrefLabel: 'Internship portfolio',
        more: 'index.html#experience',
      },
      ...otherRoles.map((role) => ({
        label: role.type,
        eyebrow: role.type,
        title: role.title,
        meta: `${role.org} · ${role.period}`,
        text: role.points.length ? '' : role.summary,
        points: role.points.slice(0, 3),
        href: role.links?.[0].href,
        more: 'index.html#experience',
      })),
    ],
  },
  {
    id: 'projects',
    label: 'Projects',
    eyebrow: '04 / Projects',
    title: 'Things I have built',
    lede: 'Every lantern on this river is something I shipped.',
    until: [28, -395],
    beats: [
      { text: "Now hop in. The things I've built are waiting on the water.", gesture: 'point', cam: 'back', at: [26, -215] },
      { text: 'ResQNet sends a call for help in a flood, even when the network is gone.', say: 'Res Q Net sends a call for help in a flood, even when the network is gone.', cam: 'boatBack' },
      { text: 'TourBuzz BD plans a group trip. MessMate BD runs a whole bachelor mess.', say: 'Tour Buzz B D plans a group trip. Mess Mate B D runs a whole bachelor mess.', cam: 'boatFront' },
      { text: 'And Beporowa is a 3D street racer that runs right in your browser.', cam: 'boatBack' },
      { text: 'Each lantern here is a project. Tap one to look closer.', cam: 'boatBack' },
    ],
    cards: ['resqnet', 'messmate', 'agricycle', 'tourbuzz', 'beporowa'].map((id) => projectCard(build[id])),
  },
  {
    id: 'research',
    label: 'Research',
    eyebrow: '05 / AI & Research',
    title: 'Where the data leads',
    lede: 'Fact-checking and machine learning, tested honestly.',
    until: [36, -450],
    beats: [
      { text: 'This part of the river matters most to me.', cam: 'falls' },
      {
        text: 'For my capstone, our team trained a model on 62,188 air quality readings from Dhaka.',
        say: 'For my capstone, our team trained a model on more than sixty two thousand air quality readings from Dhaka.',
        cam: 'boatFront',
      },
      {
        text: 'And Jachai checks news claims. It shows its sources, and a person makes the final call.',
        say: 'And Jaa-chai checks news claims. It shows its sources, and a person makes the final call.',
        cam: 'boatBack',
      },
    ],
    cards: [
      {
        label: 'Air Quality ML',
        eyebrow: 'Capstone research',
        title: featured.title,
        meta: featured.role,
        points: [
          '62,188 IoT sensor readings from Badda and Aftabnagar, Dhaka',
          'Random Forest compared with LightGBM, KNN and SVM',
          'Time-ordered hold-out: R² 0.9933, RMSE 3.41',
        ],
        image: featured.image.src,
        href: featured.links[0].href,
        more: 'index.html#project-air-quality',
      },
      projectCard(build.jachai),
    ],
  },
  {
    id: 'running',
    label: 'Running',
    eyebrow: '06 / Co-curricular',
    title: 'Five finish lines',
    lede: 'Five certified races in Dhaka during 2026.',
    until: [112, -432],
    beats: [
      { text: "Off the boat. When I'm away from the keyboard, I run.", gesture: 'wave', cam: 'three', at: [92, -438] },
      {
        text: 'Five races in 2026, and my pace dropped from 11:21 to 7:41 per kilometre.',
        say: 'Five races this year, and my pace dropped from eleven twenty one, to seven forty one, per kilometre.',
        gesture: 'open',
        cam: 'front',
      },
    ],
    cards: races.map((r) => ({
      label: r.when,
      eyebrow: 'Race certificate',
      title: r.event,
      meta: `${r.when} · ${r.place}`,
      points: [`${formatKm(r.km)} in ${formatTime(r.time)}`, `Pace ${formatPace(paceOf(r))} /km`, r.result],
      image: `assets/img/certificates/${r.id}-thumb.webp`,
      more: 'index.html#cocurricular',
    })),
  },
  {
    id: 'gallery',
    label: 'Gallery',
    eyebrow: '07 / Moments',
    title: 'What I keep',
    lede: 'Achievements, workshops and the people along the way.',
    until: [122, -450],
    beats: [
      { text: 'These are the moments I keep.', gesture: 'open', cam: 'photos' },
      { text: 'Workshops, my thesis defense, and the people who were there along the way.', gesture: 'chest', cam: 'photos' },
    ],
    cards: [
      {
        label: 'Achievements',
        eyebrow: 'Achievements',
        title: 'Milestones so far',
        points: milestones.map((m) => `${m.title}: ${m.value}`),
        more: 'index.html#achievements',
      },
      {
        label: 'Photo gallery',
        eyebrow: 'Gallery',
        title: 'Moments beyond the screen',
        text: `${gallery.length} captioned photos from my thesis defense, workshops, club events, runs and football.`,
        image: `assets/img/gallery/${gallery[0].id}-thumb.webp`,
        more: 'index.html#gallery',
      },
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    eyebrow: '08 / Contact',
    title: "Let's build something",
    lede: 'Thanks for walking with me.',
    until: [86, -472],
    column: true,
    beats: [
      { text: "That's the walk so far. Thanks for coming with me.", gesture: 'chest', cam: 'three' },
      { text: "If you're building something and want a hand, you know where to find me.", gesture: 'wave', cam: 'end', turn: true },
    ],
    cards: [
      { label: 'Internship portfolio', link: profile.links.internship },
      { label: 'GitHub', link: profile.links.github },
      { label: 'LinkedIn', link: profile.links.linkedin },
      { label: 'Email', link: `mailto:${profile.email}` },
      { label: 'Call me', link: `tel:${profile.phones[0].replace(/[^+\d]/g, '')}` },
      { label: 'Download CV', link: profile.cv, download: 'Tariful_Hoque_CV_2026.pdf' },
    ],
  },
]

/** Every beat in order, with its chapter. */
export const beats = chapters.flatMap((chapter, c) =>
  chapter.beats.map((beat, i) => ({ ...beat, say: beat.say || beat.text, chapter: c, first: i === 0, indexInChapter: i })),
)

# Tariful Hoque — Portfolio

Personal portfolio of **Tariful Hoque**: CSE graduate (East West University, Dhaka) and IT Intern in the AI Integration & Cybersecurity wing at YSSE, working across AI-driven full-stack development, machine learning and UI/UX.

**Live site:** <https://tariful-portfolio.vercel.app/>

## What's inside

- **Hero** with a live radar, a typing "currently…" line, a particle field and a public visit counter.
- **Dark and light mode**, dark by default, with the choice saved in the browser.
- **About** and **Skills**: 142 skills and tools in 11 groups, each with the project, internship or CV entry that backs it.
- **Projects**, in the order of the CV: ResQNet, Jachai, MessMate BD, Air Quality Prediction (research case study), AgriCycle, TourBuzz BD, Beporowa, and two smaller ones.
- **Experience:** the YSSE internship by area of work with links to all 13 assignments in the [internship portfolio](https://tariful-internship-portfolio.vercel.app/), the hackathon team lead role, independent products, capstone research and club volunteering.
- **Achievements** with certificates.
- **Co-curricular:** race certificates with pace bars.
- **Gallery** of 20 photos with category filters, captions and a keyboard / swipe lightbox.
- **3D Forest Walk** (`experience.html`): a scroll-driven Three.js walk through the same content, with an avatar, subtitles, sound and a card version for devices without WebGL.

## Stack

Plain **HTML, CSS and vanilla JavaScript (ES modules)**. No framework, no build step, no npm.

| Path | What it does |
|---|---|
| `index.html` | Page shell, SEO / Open Graph tags, icons, contact form |
| `experience.html` | The 3D Forest Walk page |
| `js/data/` | **All content** (profile, skills, projects, experience, education, achievements, co-curricular) |
| `js/components/` | Small render functions that turn the data into markup |
| `js/motion/` | Reveals, scroll and pointer effects, radar and typing effects |
| `js/walk/` | The 3D walk: scene, avatar, boat, audio, script |
| `css/` | `base` (tokens, dark and light theme), `shell` (header, panels, footer), `overview` (first screen), `sections`, `work` (projects), `motion`, `walk` |

External resources: Google Fonts, Three.js r160 from jsDelivr (3D page only), the free Abacus API (visit counter) and Web3Forms (contact form, once `formAccessKey` is set in `js/data/profile.js`).

## Run locally

ES modules need a web server, so double-clicking `index.html` will not work.

```bash
git clone https://github.com/tariful-hoque-dev/tariful-portfolio.git
cd tariful-portfolio
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Updating content

Edit the files in `js/data/` and reload the page. Gallery photos go in `assets/img/gallery/` as `name.webp` plus `name-thumb.webp`, with one entry in `js/data/achievements.js`.

## Deploy

Hosted on **Vercel**, which deploys every push to `main` automatically. It is a static site: no build command, and the output folder is the repository root. `vercel.json` holds the security headers and caching (`netlify.toml` does the same if the site is hosted on Netlify).

## Accessibility

Semantic landmarks, a skip link, visible focus styles, labelled form fields and keyboard-operable menu, filters and photo viewer. `prefers-reduced-motion` is respected.

---

© 2026 Tariful Hoque

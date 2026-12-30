// Co-curricular activities: race certificates, newest first.
// Every figure below is printed on the certificate itself, except the Tiger
// Run date, which Tariful confirmed because that certificate shows none.

export const races = [
  {
    id: 'diabeat-run',
    event: 'Emlino DiaBeat Run',
    date: '2026-11-14',
    when: '14 Nov 2026',
    place: 'Hatirjheel, Dhaka',
    km: 7.5,
    time: '00:57:41',
    result: 'Overall 364 / 1,105 · Gender 355 / 1,012 · Bib 7626',
    w: 760,
    h: 552,
  },
  {
    id: 'family-runners',
    event: 'G1 Advance Family Runners 15K Run 2026',
    date: '2026-10-30',
    when: '30 Oct 2026',
    place: 'Family Runners',
    km: 7.5,
    time: '01:02:16',
    result: '384th place · Category M · Bib 7575',
    w: 760,
    h: 471,
  },
  {
    id: 'activepulse',
    event: 'Turkish Airlines ActivePulse International Half Marathon 2026',
    date: '2026-09-18',
    when: '18 Sep 2026',
    place: 'Hatirjheel, Dhaka',
    km: 7.321,
    time: '01:02:31',
    result: 'Overall 707 / 2,522 · Gender rank 680',
    w: 760,
    h: 526,
  },
  {
    id: 'haier-summer-run',
    event: 'Haier Bangladesh Summer Run 2026',
    date: '2026-08-14',
    when: '14 Aug 2026',
    place: 'Hatirjheel, Dhaka',
    km: 7.5,
    time: '01:10:42',
    result: 'Overall 363 / 613 · Gender 348 / 552',
    w: 760,
    h: 456,
  },
  {
    id: 'tiger-run',
    event: 'Pantonix Tiger Run Dhaka 2026',
    date: '2026-07-25',
    when: '25 Jul 2026',
    place: 'Dhaka',
    km: 7.5,
    time: '01:25:07',
    result: 'Overall 1,246 / 1,316 · Gender 1,160 / 1,213',
    w: 760,
    h: 546,
  },
]

const seconds = (time) => time.split(':').reduce((total, part) => total * 60 + Number(part), 0)

/** Seconds per kilometre. */
export const paceOf = (race) => seconds(race.time) / race.km

/** 461.5 becomes "7:41". */
export function formatPace(perKm) {
  const whole = Math.round(perKm)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

/** "00:57:41" becomes "57:41"; "01:02:16" becomes "1:02:16". */
export const formatTime = (time) => time.replace(/^00:/, '').replace(/^0(\d:)/, '$1')

export const formatKm = (km) => `${Number(km.toFixed(3))} km`

const dated = races.filter((r) => r.date).sort((a, b) => a.date.localeCompare(b.date))
const best = races.filter((r) => r.km === 7.5).reduce((a, b) => (seconds(b.time) < seconds(a.time) ? b : a))

export const summary = {
  count: races.length,
  totalKm: races.reduce((sum, r) => sum + r.km, 0),
  best,
  dated,
  firstPace: paceOf(dated[0]),
  bestPace: Math.min(...races.map(paceOf)),
}

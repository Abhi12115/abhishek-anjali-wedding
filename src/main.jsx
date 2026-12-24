import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, Flower2, Heart, MapPin, Menu, Music2, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import './styles.css'
import './festival.css'
import templeIntro from './temple-wedding-intro.jpg'
import chapter01Beginning from './assets/chapter-01-beginning.jpg'
import chapter02Plans from './assets/chapter-02-plans.jpg'
import chapter03Request from './assets/chapter-03-request.jpg'
import chapter04Birthday from './assets/chapter-04-birthday.jpg'
import chapter05FirstDate from './assets/chapter-05-first-date.jpg'
import chapter06Confession from './assets/chapter-06-confession.jpg'
import chapter07NextChapter from './assets/chapter-07-next-chapter.jpg'

const googleScriptUrl = (import.meta.env.VITE_GOOGLE_SCRIPT_URL || '').trim()
const RSVP_STORAGE_KEY = 'aa_wedding_rsvp_phones_v1'
const normalizePhoneDigits = raw => String(raw || '').replace(/\D/g, '')
const getPhoneKey = digits => (digits.length > 10 ? digits.slice(-10) : digits)
const getSavedPhones = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(RSVP_STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch { return [] }
}
const saveSubmittedPhone = key => {
  try {
    const list = getSavedPhones()
    if (!list.includes(key)) localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify([...list, key]))
  } catch { /* ignore storage errors */ }
}

const FAROHAR_MAPS_URL = 'https://share.google/WrOvpKvJFMhsCMPjZ'
const ZINIBAA_MAPS_URL = 'https://maps.app.goo.gl/6UGxo4Q8Xo3ph9oL9'

const events = [
  { id: 'abhishek-grahsatak', title: "Abhishek's Grahsatak", date: '26 February 2027', time: '10:00 AM', venue: 'ZINIBAA FARM', address: 'Beside Ramji Residency, Jahangirpura, Surat, Gujarat, India', map: ZINIBAA_MAPS_URL, day: '26 FEB', category: "Abhishek’s Day", icon: '✦' },
  { id: 'reception', title: 'Reception', date: '26 February 2027', time: '7:00 PM', venue: 'ZINIBAA FARM', address: 'Beside Ramji Residency, Jahangirpura, Surat, Gujarat, India', map: ZINIBAA_MAPS_URL, day: '26 FEB', category: 'A celebration together', icon: '❋' },
  { id: 'anjali-grahsatak', title: "Anjali's Grahsatak", date: '27 February 2027', time: '10:00 AM', venue: 'Farohar Farms', address: 'Opposite Pal RTO, Adajan, Surat, Gujarat, India', map: FAROHAR_MAPS_URL, day: '27 FEB', category: "Anjali’s Day", icon: '✿' },
  { id: 'marriage', title: 'Marriage', date: '27 February 2027', time: '7:00 PM', venue: 'Farohar Farms', address: 'Opposite Pal RTO, Adajan, Surat, Gujarat, India', map: FAROHAR_MAPS_URL, day: '27 FEB', category: 'The forever begins', icon: '♡' },
]

const venues = [
  {
    id: 'zinibaa',
    dateLabel: '26 FEBRUARY 2027',
    dayBadge: '26 FEB',
    name: 'ZINIBAA FARM',
    shortTag: 'ZINIBAA FARM',
    landmark: 'Beside Ramji Residency, Jahangirpura',
    address: 'Beside Ramji Residency, Jahangirpura, Surat, Gujarat, India.',
    mapUrl: ZINIBAA_MAPS_URL,
    embedUrl: 'https://maps.google.com/maps?q=Zinibaa+Farm,+Ramji+Residency,+Jahangirpura,+Surat,+Gujarat&t=&z=15&ie=UTF8&iwloc=&output=embed',
    eventIds: ['abhishek-grahsatak', 'reception'],
    artClass: 'venue-art-one',
    symbol: '✦',
  },
  {
    id: 'farohar',
    dateLabel: '27 FEBRUARY 2027',
    dayBadge: '27 FEB',
    name: 'Farohar Farms',
    shortTag: 'FAROHAR FARMS',
    landmark: 'Opposite Pal RTO, Adajan',
    address: 'Opposite Pal RTO, Adajan, Surat, Gujarat, India.',
    mapUrl: FAROHAR_MAPS_URL,
    embedUrl: 'https://maps.google.com/maps?q=Farohar+Farms,+Opposite+Pal+RTO,+Adajan,+Surat,+Gujarat&t=&z=15&ie=UTF8&iwloc=&output=embed',
    eventIds: ['anjali-grahsatak', 'marriage'],
    artClass: 'venue-art-two',
    symbol: '✧',
  },
]

const dayLabels = {
  full: { day1: "ABHISHEK'S DAY · ZINIBAA FARM", day2: "ANJALI'S DAY · FAROHAR FARMS" },
  abhishek: { day1: "ABHISHEK'S DAY · ZINIBAA FARM", day2: 'THE WEDDING DAY · FAROHAR FARMS' },
  'abhishek-grahsatak-reception': { day1: "ABHISHEK'S DAY · ZINIBAA FARM", day2: '' },
  'abhishek-reception-marriage': { day1: 'RECEPTION · ZINIBAA FARM', day2: 'THE WEDDING · FAROHAR FARMS' },
  'abhishek-reception': { day1: 'RECEPTION · ZINIBAA FARM', day2: '' },
  anjali: { day1: '', day2: "ANJALI'S DAY · FAROHAR FARMS" },
  'anjali-marriage': { day1: '', day2: 'THE WEDDING · FAROHAR FARMS' },
}
const inviteSets = {
  full: {
    label: 'The complete invitation',
    ids: events.map(e => e.id),
    first: 'Abhishek',
    second: 'Anjali',
    dateMode: 'both',
    shortDate: '26 · 27 FEB 2027',
    longDate: '26 — 27 FEBRUARY 2027',
    countdownTarget: '2027-02-27T19:00:00+05:30',
    countdownNote: 'Until forever begins · 27 Feb 2027, 7:00 PM IST',
    eventsHeading: 'Two days. A lifetime',
    venueHeading: 'Two venues.',
    venueSub: 'Tap any map to zoom in, or open directly in Google Maps for live turn-by-turn directions.',
  },
  abhishek: {
    label: "Abhishek's invitation",
    ids: ['abhishek-grahsatak', 'reception', 'marriage'],
    first: 'Abhishek',
    second: 'Anjali',
    dateMode: 'both',
    shortDate: '26 · 27 FEB 2027',
    longDate: '26 — 27 FEBRUARY 2027',
    countdownTarget: '2027-02-27T19:00:00+05:30',
    countdownNote: 'Until forever begins · 27 Feb 2027, 7:00 PM IST',
    eventsHeading: 'Two days. A lifetime',
    venueHeading: 'Two venues.',
    venueSub: 'Tap any map to zoom in, or open directly in Google Maps for live turn-by-turn directions.',
  },
  'abhishek-grahsatak-reception': {
    label: "Abhishek's Grahsatak & Reception",
    ids: ['abhishek-grahsatak', 'reception'],
    first: 'Abhishek',
    second: 'Anjali',
    dateMode: '26',
    shortDate: '26 FEB 2027',
    longDate: '26 FEBRUARY 2027',
    countdownTarget: '2027-02-26T10:00:00+05:30',
    countdownNote: 'Until the celebrations begin · 26 Feb 2027, 10:00 AM IST',
    eventsHeading: 'One day. A lifetime',
    venueHeading: 'The venue.',
    venueSub: 'Tap the map to zoom in, or open directly in Google Maps for live turn-by-turn directions.',
  },
  'abhishek-reception-marriage': {
    label: 'Reception & Marriage',
    ids: ['reception', 'marriage'],
    first: 'Abhishek',
    second: 'Anjali',
    dateMode: 'both',
    shortDate: '26 · 27 FEB 2027',
    longDate: '26 — 27 FEBRUARY 2027',
    countdownTarget: '2027-02-27T19:00:00+05:30',
    countdownNote: 'Until forever begins · 27 Feb 2027, 7:00 PM IST',
    eventsHeading: 'Two evenings. A lifetime',
    venueHeading: 'Two venues.',
    venueSub: 'Tap any map to zoom in, or open directly in Google Maps for live turn-by-turn directions.',
  },
  'abhishek-reception': {
    label: 'Reception invitation',
    ids: ['reception'],
    first: 'Abhishek',
    second: 'Anjali',
    dateMode: '26',
    shortDate: '26 FEB 2027',
    longDate: '26 FEBRUARY 2027',
    countdownTarget: '2027-02-26T19:00:00+05:30',
    countdownNote: 'Until the reception begins · 26 Feb 2027, 7:00 PM IST',
    eventsHeading: 'One evening. A lifetime',
    venueHeading: 'The venue.',
    venueSub: 'Tap the map to zoom in, or open directly in Google Maps for live turn-by-turn directions.',
  },
  anjali: {
    label: "Anjali's Grahsatak & Marriage",
    ids: ['anjali-grahsatak', 'marriage'],
    first: 'Anjali',
    second: 'Abhishek',
    dateMode: '27',
    shortDate: '27 FEB 2027',
    longDate: '27 FEBRUARY 2027',
    countdownTarget: '2027-02-27T19:00:00+05:30',
    countdownNote: 'Until forever begins · 27 Feb 2027, 7:00 PM IST',
    eventsHeading: 'One day. A lifetime',
    venueHeading: 'The venue.',
    venueSub: 'Tap the map to zoom in, or open directly in Google Maps for live turn-by-turn directions.',
  },
  'anjali-marriage': {
    label: 'Marriage invitation',
    ids: ['marriage'],
    first: 'Anjali',
    second: 'Abhishek',
    dateMode: '27',
    shortDate: '27 FEB 2027',
    longDate: '27 FEBRUARY 2027',
    countdownTarget: '2027-02-27T19:00:00+05:30',
    countdownNote: 'Until forever begins · 27 Feb 2027, 7:00 PM IST',
    eventsHeading: 'One evening. A lifetime',
    venueHeading: 'The venue.',
    venueSub: 'Tap the map to zoom in, or open directly in Google Maps for live turn-by-turn directions.',
  },
}
function getInviteType() {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/'
  if (path === '/anjali/marriage' || path === '/invite/anjali/marriage') return 'anjali-marriage'
  if (path === '/anjali' || path === '/anjali/all' || path === '/invite/anjali') return 'anjali'
  if (path === '/abhishek/grahsatak-reception' || path === '/invite/abhishek/grahsatak-reception') return 'abhishek-grahsatak-reception'
  if (path === '/abhishek/reception-marriage' || path === '/invite/abhishek/reception-marriage') return 'abhishek-reception-marriage'
  if (path === '/abhishek/reception' || path === '/invite/abhishek/reception') return 'abhishek-reception'
  if (path === '/abhishek' || path === '/invite/abhishek') return 'abhishek'
  return 'full'
}
function getInviteeName() {
  try {
    const params = new URLSearchParams(window.location.search)
    const raw = params.get('to') || params.get('guest') || params.get('name') || ''
    const cleaned = raw.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60)
    return cleaned
  } catch {
    return ''
  }
}
function getGoogleCalendarUrl(event, coupleLabel = 'Abhishek & Anjali') {
  const [day, month, year] = event.date.split(' ')
  const months = { January:'01', February:'02', March:'03', April:'04', May:'05', June:'06', July:'07', August:'08', September:'09', October:'10', November:'11', December:'12' }
  const [hourRaw, minute, meridiem] = event.time.match(/(\d+):(\d+)\s(AM|PM)/).slice(1)
  let hour = Number(hourRaw) % 12
  if (meridiem === 'PM') hour += 12
  const startDate = new Date(`${year}-${months[month]}-${day.padStart(2,'0')}T${String(hour).padStart(2,'0')}:${minute}:00+05:30`)
  const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000)
  const fmt = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.title} — ${coupleLabel}`,
    dates: `${fmt(startDate)}/${fmt(endDate)}`,
    location: `${event.venue}, ${event.address}`,
    details: `Join us to celebrate ${coupleLabel} in Surat.\nDirections: ${event.map}`,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
function Palace() {
  return (
    <div
      className="palace-art"
      aria-hidden="true"
      style={{
        backgroundImage: `url(${templeIntro})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat'
      }}
    />
  )
}
function Petals() { return <div className="petal-field" aria-hidden="true">{Array.from({length:18},(_,i)=><i key={i} style={{'--i':i,'--delay':`${(i%7)*-1.4}s`,'--left':`${(i*17)%100}%`}}/>)}</div> }
function SoundIcon({ active }) {
  return (
    <svg className={`sound-svg ${active ? 'is-on' : 'is-off'}`} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6.5 9H3.5a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3L11 19V5Z" />
      <path className="sound-wave wave-1" d="M15 9.2a4 4 0 0 1 0 5.6" />
      <path className="sound-wave wave-2" d="M18 6.4a8 8 0 0 1 0 11.2" />
      <line className="sound-slash" x1="3.5" y1="3.5" x2="20.5" y2="20.5" />
    </svg>
  )
}
function EqualizerIcon({ active }) {
  return (
    <svg className={`note-svg ${active ? 'is-on' : 'is-off'}`} viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="note-glyph">
        <path d="M11 17.5V4.8c2.6.8 5.2 2.2 5.4 5.2" />
        <ellipse cx="8.2" cy="17.8" rx="3.1" ry="2.4" transform="rotate(-18 8.2 17.8)" fill="currentColor" stroke="none" />
      </g>
      <line className="note-slash" x1="3.5" y1="3.5" x2="20.5" y2="20.5" />
    </svg>
  )
}
function EventCard({ event, index, coupleLabel, showDayHeader, dayLabel }) {
  const [dayNum, monthName, year] = event.date.split(' ')
  const monthShort = monthName.slice(0, 3).toUpperCase()
  return (
    <div className="timeline-item" style={{ '--card-index': index }}>
      <div className="timeline-node" aria-hidden="true">
        <span className="timeline-diamond"><i>{event.icon}</i></span>
      </div>
      <div className="timeline-content">
        {showDayHeader && (
          <div className="timeline-day-pill">
            <span>{event.date.toUpperCase()}</span>
            <i />
            <em>{dayLabel}</em>
          </div>
        )}
        <article className="wedding-pass">
          <div className="pass-stub">
            <div className="pass-arch-frame">
              <span className="pass-ornament">{event.icon}</span>
              <strong className="pass-day-num">{dayNum}</strong>
              <span className="pass-month">{monthShort} {year}</span>
              <span className="pass-time-chip">
                <Clock3 size={12} /> {event.time} IST
              </span>
            </div>
          </div>
          <div className="pass-seam" aria-hidden="true">
            <span className="seam-notch notch-a" />
            <i />
            <span className="seam-notch notch-b" />
          </div>
          <div className="pass-body">
            <div className="pass-topline">
              <span>{event.category}</span>
              <span className="pass-badge">PASS 0{index + 1}</span>
            </div>
            <h3>{event.title}</h3>
            <div className="pass-venue">
              <MapPin size={17} className="pass-pin-icon" />
              <div>
                <strong>{event.venue}</strong>
                <p>{event.address}</p>
              </div>
            </div>
            <div className="pass-actions">
              <a href={event.map} target="_blank" rel="noopener noreferrer" className="pass-dir-btn">
                Get directions <ArrowRight size={14} />
              </a>
              <a href={getGoogleCalendarUrl(event, coupleLabel)} target="_blank" rel="noopener noreferrer" className="pass-cal-btn">
                <CalendarDays size={14} /> Save to Google Calendar
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}
const story = [
  { n:'01', year:'THE BEGINNING', title:'Same place. Different departments.', place:'Same workplace · Surat', text:'Same organisation. Different departments. Abhishek wanted to say hello, but somehow never found the right moment.', visual:'office', image:chapter01Beginning, alt:'3D animated illustration of Abhishek working in Operations and glancing thoughtfully toward Anjali in Human Resources, wondering: Should I say hello?', caption:'Operations × HR' },
  { n:'02', year:'2023 — 2025', title:'Life had its own plans.', place:'A little distance, a familiar connection', text:'Then he moved away for higher studies, while life took them on different journeys. Yet, one familiar connection remained.', visual:'calendar', image:chapter02Plans, alt:'3D animated illustration of Abhishek walking through a sunlit university campus while Anjali smiles by a sunny window in Surat, linked by a subtle golden thread.', caption:'Facebook friends, quietly' },
  { n:'03', year:'2025', title:'The request that took courage.', place:'Instagram · Request sent', text:"A new Instagram account, a few familiar connections... and one request that took a little extra courage. Anjali accepted within a day. But Abhishek's next challenge was much bigger: finding the perfect first message!", visual:'phone', image:chapter03Request, alt:'3D animated illustration of Abhishek sending an Instagram follow request in the evening and Anjali smiling as she accepts it the next day.', caption:'Request sent. Accepted a day later.' },
  { n:'04', year:'2026', title:'One little birthday wish.', place:'A conversation begins', text:'For almost a year, Abhishek was preparing himself to start a conversation. Sometimes, all it takes is one little birthday wish to change the course of a story.', visual:'birthday', image:chapter04Birthday, alt:'3D animated illustration of Abhishek sending a Happy Birthday wish and Anjali smiling beside a candlelit birthday cake.', caption:'The first message that mattered' },
  { n:'05', year:'THE FIRST DATE', title:'A little spark.', place:'Coffee, conversations & more', text:'One meeting turned into many. Conversations became memories. And somewhere along the way, a little spark became something special.', visual:'cafe', image:chapter05FirstDate, alt:'3D animated illustration of Abhishek and Anjali laughing over coffee and cafe food at a warm golden-lit boutique cafe.', caption:'One date became many memories' },
  { n:'06', year:'THE CONFESSION', title:'Two hearts, one honest moment.', place:'The feeling was mutual', text:'And one day, they finally said what their hearts already knew.', visual:'confession', image:chapter06Confession, alt:'3D animated illustration of Abhishek and Anjali holding hands on a fairy-lit twilight rooftop under a crescent moon.', caption:'The beginning of always' },
  { n:'07', year:'THE NEXT CHAPTER', title:'From a friend request to forever.', place:'Abhishek & Anjali · 2027', text:'Some stories take a little longer. Ours was worth every moment.', visual:'wedding', image:chapter07NextChapter, alt:'3D animated illustration of Abhishek and Anjali in traditional Indian wedding attire holding hands inside a glowing floral mandap.', caption:'Save the date · 26 & 27 February 2027' },
]
function StoryVisual({chapter}) {
  return (
    <div className="scene-visual story-image-scene">
      <img src={chapter.image} alt={chapter.alt} loading="eager" decoding="async" />
    </div>
  )
}
function App() {
  const inviteType = getInviteType()
  const invite = inviteSets[inviteType]
  const inviteeName = useMemo(() => getInviteeName(), [])
  const visibleEvents = events.filter(e=>invite.ids.includes(e.id))
  const [introDone,setIntroDone] = useState(false)
  const [menuOpen,setMenuOpen] = useState(false)
  const [scrolled,setScrolled] = useState(false)
  const [storyIndex,setStoryIndex] = useState(0)
  const [musicOn,setMusicOn] = useState(false)
  const [rsvpStatus,setRsvpStatus] = useState('')
  const [rsvpTone,setRsvpTone] = useState('')
  const [rsvpBusy,setRsvpBusy] = useState(false)
  const [rsvpReceipt,setRsvpReceipt] = useState(null)
  const [form,setForm] = useState({name:inviteeName,phone:'',guestCount:1,selectedFunctions:[],unableToAttend:false,message:'',website:''})
  const musicContextRef = useRef(null)
  const musicTimerRef = useRef(null)
  const audioRef = useRef(null)
  const audioFadeRef = useRef(null)
  const hasMp3Ref = useRef(false)
  const userMutedRef = useRef(false)
  const musicPlayingRef = useRef(false)
  const touchStartXRef = useRef(null)
  const timelineRef = useRef(null)
  const sectionEvents = useMemo(()=>visibleEvents,[inviteType])
  const weddingDate = new Date(invite.countdownTarget).getTime()
  const [now,setNow] = useState(Date.now())
  useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[])
  const remaining = Math.max(0,weddingDate-now)
  const countdown = {days:Math.floor(remaining/86400000),hours:Math.floor(remaining%86400000/3600000),minutes:Math.floor(remaining%3600000/60000),seconds:Math.floor(remaining%60000/1000)}
  const stopMusic = () => {
    musicPlayingRef.current = false
    if (audioFadeRef.current) { clearInterval(audioFadeRef.current); audioFadeRef.current = null }
    if (musicTimerRef.current) { clearTimeout(musicTimerRef.current); musicTimerRef.current = null }
    if (audioRef.current) {
      audioRef.current.pause()
    }
    if (musicContextRef.current) {
      const ctx = musicContextRef.current
      musicContextRef.current = null
      ctx.close().catch(() => {})
    }
  }
  const startSynthMusic = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) { setMusicOn(false); return }
    const ctx = new AudioContextClass()
    musicContextRef.current = ctx

    // Epic theatrical mastering chain: wide glue + gentle ceiling limiter.
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -14
    limiter.knee.value = 18
    limiter.ratio.value = 4
    limiter.connect(ctx.destination)

    const master = ctx.createGain()
    master.gain.setValueAtTime(0.001, ctx.currentTime)
    master.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 2.0)
    master.connect(limiter)

    // Monumental 4.6-second sacred temple / cinema-hall stereo reverb.
    const reverbLen = Math.floor(ctx.sampleRate * 4.6)
    const impulse = ctx.createBuffer(2, reverbLen, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch)
      for (let i = 0; i < reverbLen; i++) {
        const t = i / reverbLen
        const swell = Math.pow(1 - t, 2.35) * (0.88 + 0.12 * Math.cos(i * 0.0012 + ch))
        data[i] = (Math.random() * 2 - 1) * swell
      }
    }
    const reverb = ctx.createConvolver()
    reverb.buffer = impulse

    const wetGain = ctx.createGain()
    wetGain.gain.value = 0.58
    const dryGain = ctx.createGain()
    dryGain.gain.value = 0.66
    dryGain.connect(master)
    reverb.connect(wetGain)
    wetGain.connect(master)

    // Deep pitch center: Sa = D (epic sacred cinema D / D-Mixolydian-Khamaj!)
    const D1 = 36.71, A1 = 55.00, D2 = 73.42, G2 = 98.00, A2 = 110.00, B2 = 123.47, C3 = 130.81
    const D3 = 146.83, E3 = 164.81, Fs3 = 185.00, G3 = 196.00, A3 = 220.00, B3 = 246.94, C4 = 261.63
    const D4 = 293.66, E4 = 329.63, Fs4 = 369.99, G4 = 392.00, A4 = 440.00, B4 = 493.88, D5 = 587.33

    // 1. SACRED SUB / FRENCH HORN DRONE (monumental warm foundation!)
    const playEpicBrassBed = (freqs, startTime, duration, peak = 0.11) => {
      const bus = ctx.createGain()
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.setValueAtTime(190, startTime)
      lp.frequency.linearRampToValueAtTime(760, startTime + duration * 0.5)
      lp.frequency.linearRampToValueAtTime(240, startTime + duration)
      lp.Q.value = 1.2

      freqs.forEach((f, idx) => {
        [-5, 5].forEach(det => {
          const osc = ctx.createOscillator()
          const og = ctx.createGain()
          osc.type = 'sawtooth'
          osc.frequency.value = f
          osc.detune.value = det
          og.gain.value = idx === 0 ? 0.52 : 0.34
          osc.connect(og)
          og.connect(lp)
          osc.start(startTime)
          osc.stop(startTime + duration + 0.25)
        })
      })

      bus.gain.setValueAtTime(0.0001, startTime)
      bus.gain.linearRampToValueAtTime(peak, startTime + duration * 0.35)
      bus.gain.setValueAtTime(peak * 0.88, startTime + duration * 0.72)
      bus.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.15)
      lp.connect(bus)
      bus.connect(dryGain)
      bus.connect(reverb)
    }

    // 2. DIVINE CHOIR PAD ("Aaaah / Ooooh" triple-formant vocal wash!)
    const playSacredChoir = (freqs, startTime, duration, peak = 0.085) => {
      const bus = ctx.createGain()
      // Vowel formant filters ("Ah" / warm choral resonance)
      const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 590; f1.Q.value = 2.6
      const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1080; f2.Q.value = 3.2
      const f3 = ctx.createBiquadFilter(); f3.type = 'bandpass'; f3.frequency.value = 2450; f3.Q.value = 4.0
      const g1 = ctx.createGain(); g1.gain.value = 0.7
      const g2 = ctx.createGain(); g2.gain.value = 0.45
      const g3 = ctx.createGain(); g3.gain.value = 0.18
      f1.connect(g1); g1.connect(bus)
      f2.connect(g2); g2.connect(bus)
      f3.connect(g3); g3.connect(bus)

      freqs.forEach(f => {
        [-8, 0, 8].forEach(det => {
          const osc = ctx.createOscillator()
          const og = ctx.createGain()
          osc.type = 'sawtooth'
          osc.frequency.value = f
          osc.detune.value = det
          og.gain.value = 0.22
          osc.connect(og)
          og.connect(f1); og.connect(f2); og.connect(f3)
          osc.start(startTime)
          osc.stop(startTime + duration + 0.3)
        })
      })

      bus.gain.setValueAtTime(0.0001, startTime)
      bus.gain.linearRampToValueAtTime(peak, startTime + duration * 0.38)
      bus.gain.setValueAtTime(peak * 0.9, startTime + duration * 0.74)
      bus.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.2)
      bus.connect(reverb)
      bus.connect(dryGain)
    }

    // 3. HEROIC SOARING SHANKH-HORN / FRENCH HORN LEAD (grand regal Indian epic phrasing!)
    const playHeroHorn = (freq, startTime, duration, prevFreq = null, peak = 0.22) => {
      const o1 = ctx.createOscillator()
      const o2 = ctx.createOscillator()
      o1.type = 'sawtooth'
      o2.type = 'triangle'
      o2.detune.value = 4

      const startF = prevFreq && prevFreq !== freq ? prevFreq : freq * 0.98
      const glide = prevFreq && prevFreq !== freq ? Math.min(0.28, duration * 0.25) : 0.12
      o1.frequency.setValueAtTime(startF, startTime)
      o1.frequency.exponentialRampToValueAtTime(freq, startTime + glide)
      o2.frequency.setValueAtTime(startF, startTime)
      o2.frequency.exponentialRampToValueAtTime(freq, startTime + glide)

      // Slow noble vibrato
      const vib = ctx.createOscillator()
      const vg = ctx.createGain()
      vib.frequency.value = 4.4
      vg.gain.setValueAtTime(0, startTime)
      vg.gain.linearRampToValueAtTime(freq * 0.0085, startTime + Math.min(0.7, duration * 0.45))
      vib.connect(vg)
      vg.connect(o1.frequency); vg.connect(o2.frequency)

      const hornLP = ctx.createBiquadFilter()
      hornLP.type = 'lowpass'
      hornLP.frequency.setValueAtTime(480, startTime)
      hornLP.frequency.linearRampToValueAtTime(1750, startTime + Math.min(0.7, duration * 0.35))
      hornLP.frequency.exponentialRampToValueAtTime(680, startTime + duration)
      hornLP.Q.value = 1.1

      const env = ctx.createGain()
      env.gain.setValueAtTime(0.0001, startTime)
      env.gain.linearRampToValueAtTime(peak, startTime + Math.min(0.32, duration * 0.22))
      env.gain.setValueAtTime(peak * 0.88, startTime + duration * 0.72)
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.1)

      o1.connect(hornLP); o2.connect(hornLP)
      hornLP.connect(env)
      env.connect(dryGain)
      env.connect(reverb)

      o1.start(startTime); o2.start(startTime); vib.start(startTime)
      const end = startTime + duration + 0.18
      o1.stop(end); o2.stop(end); vib.stop(end)
    }

    // 4. CEREMONIAL NAGADA / ORCHESTRAL TAIKO BOOM (deep sacred heartbeat!)
    const playNagada = (startTime, pitch = 78, vel = 0.5) => {
      const osc = ctx.createOscillator()
      const sub = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      sub.type = 'triangle'
      osc.frequency.setValueAtTime(pitch * 1.9, startTime)
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.62, startTime + 0.22)
      sub.frequency.setValueAtTime(pitch * 0.9, startTime)
      sub.frequency.exponentialRampToValueAtTime(36, startTime + 0.4)
      const sg = ctx.createGain(); sg.gain.value = 0.55
      g.gain.setValueAtTime(0.0001, startTime)
      g.gain.linearRampToValueAtTime(vel, startTime + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.95)
      osc.connect(g); sub.connect(sg); sg.connect(g)
      g.connect(dryGain); g.connect(reverb)
      osc.start(startTime); sub.start(startTime)
      osc.stop(startTime + 1.0); sub.stop(startTime + 1.0)
    }

    // 5. SACRED MANJIRA / TEMPLE BELL (auspicious glistening shimmer!)
    const playTempleBell = (freq, startTime, peak = 0.11) => {
      [1, 2.756, 5.4].forEach((mult, idx) => {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq * mult
        const amp = peak * (idx === 0 ? 1 : idx === 1 ? 0.35 : 0.15)
        g.gain.setValueAtTime(0.0001, startTime)
        g.gain.linearRampToValueAtTime(amp, startTime + 0.008)
        g.gain.exponentialRampToValueAtTime(0.0001, startTime + (idx === 0 ? 3.4 : 1.5))
        osc.connect(g)
        g.connect(reverb)
        osc.start(startTime)
        osc.stop(startTime + 3.5)
      })
    }

    // Original grand sacred Indian-epic 4-movement loop (~5.6s per majestic bar, 22.4s grand cycle!)
    // Deeply ceremonial, royal, goosebump-inducing — Dmaj / D-Mixolydian-Khamaj grandeur!
    const movements = [
      // Movement 1: Dawn at the Temple (D pedal — serene sacred opening + deep nagada!)
      {
        brass: [D2, A2, D3],
        choir: [D3, A3, Fs4, D4],
        bell: D5,
        drums: [0, 2.8],
        horn: [
          { t: 0.4, d: 2.3, f: A3 },
          { t: 2.7, d: 2.7, f: D4, g: true },
        ],
      },
      // Movement 2: Royal Procession (C -> D lift — noble & triumphant!)
      {
        brass: [C3 / 2, G2, C3],
        choir: [C3, G3, E4, C4],
        bell: A4,
        drums: [0, 1.4, 2.8, 4.2],
        horn: [
          { t: 0.2, d: 1.5, f: E4 },
          { t: 1.7, d: 1.3, f: Fs4, g: true },
          { t: 3.0, d: 2.4, f: G4, g: true },
        ],
      },
      // Movement 3: Divine Union (G -> A soaring peak — huge choir + heroic horn!)
      {
        brass: [G2 / 2, G2, D3],
        choir: [G3, B3, D4, G4],
        bell: B4,
        drums: [0, 0.9, 1.85, 2.8, 3.75, 4.65],
        horn: [
          { t: 0.2, d: 1.3, f: Fs4 },
          { t: 1.5, d: 1.3, f: G4, g: true },
          { t: 2.8, d: 2.6, f: A4, g: true },
        ],
      },
      // Movement 4: Eternal Blessing (A -> D majestic resolution — lingering golden glow!)
      {
        brass: [D1, D2, A2],
        choir: [D3, A3, D4, Fs4],
        bell: D5,
        drums: [0, 2.8],
        horn: [
          { t: 0.2, d: 1.5, f: G4 },
          { t: 1.7, d: 1.2, f: Fs4, g: true },
          { t: 2.9, d: 1.1, f: E4, g: true },
          { t: 4.0, d: 2.2, f: D4, g: true },
        ],
      },
    ]

    const barSec = 5.6
    const scheduleMovement = (idx) => {
      if (ctx.state === 'closed' || musicContextRef.current !== ctx) return
      const mv = movements[idx % movements.length]
      const t0 = ctx.currentTime + 0.08

      // Huge brass foundation & sacred choir wash
      playEpicBrassBed(mv.brass, t0, barSec + 0.7, 0.115)
      playSacredChoir(mv.choir, t0, barSec + 0.9, 0.092)

      // Ceremonial nagada / orchestral boom pulses
      mv.drums.forEach((dt, n) => {
        playNagada(t0 + dt, n === 0 ? 74 : 88, n === 0 ? 0.52 : 0.34)
      })

      // Shimmering auspicious temple bell
      playTempleBell(mv.bell, t0 + 0.05, 0.09)
      playTempleBell(mv.bell * 1.5, t0 + 2.8, 0.055)

      // Heroic royal horn soaring across the hall
      let prevFreq = null
      mv.horn.forEach(h => {
        playHeroHorn(h.f, t0 + h.t, h.d, h.g ? prevFreq : null, 0.22)
        prevFreq = h.f
      })

      musicTimerRef.current = setTimeout(() => scheduleMovement(idx + 1), barSec * 1000)
    }

    ctx.resume().then(() => {
      if (ctx.state === 'running' && musicContextRef.current === ctx) {
        musicPlayingRef.current = true
        setMusicOn(true)
        scheduleMovement(0)
      } else {
        stopMusic()
        setMusicOn(false)
      }
    }).catch(() => {
      stopMusic()
      setMusicOn(false)
    })
  }
  const startMusic = () => {
    if (musicPlayingRef.current) return
    // Clean up any previously suspended AudioContext so two streams never overlap.
    if (musicContextRef.current) {
      const old = musicContextRef.current
      musicContextRef.current = null
      old.close().catch(() => {})
    }
    if (hasMp3Ref.current) {
      if (!audioRef.current) {
        const el = new Audio('/wedding-music.mp3')
        el.loop = true
        el.volume = 0
        audioRef.current = el
      }
      const el = audioRef.current
      el.volume = 0
      el.play().then(() => {
        musicPlayingRef.current = true
        setMusicOn(true)
        const targetVol = 0.65
        audioFadeRef.current = setInterval(() => {
          if (!el || el.paused) { clearInterval(audioFadeRef.current); return }
          el.volume = Math.min(targetVol, el.volume + 0.06)
          if (el.volume >= targetVol) { clearInterval(audioFadeRef.current); audioFadeRef.current = null }
        }, 90)
      }).catch(() => {
        // Autoplay blocked or MP3 failed — keep button clearly ready.
        musicPlayingRef.current = false
        setMusicOn(false)
      })
      return
    }
    startSynthMusic()
  }
  // Auto-start music by default when invitation opens; if browser blocks autoplay, unlock on first tap anywhere.
  useEffect(() => {
    let cancelled = false
    const tryAutoStart = () => {
      if (cancelled || userMutedRef.current || musicPlayingRef.current) return
      startMusic()
    }
    fetch('/wedding-music.mp3', { method: 'HEAD' })
      .then(res => {
        const type = res.headers.get('content-type') || ''
        if (res.ok && type.startsWith('audio/')) hasMp3Ref.current = true
      })
      .catch(() => {})
      .finally(() => tryAutoStart())

    const onFirstGesture = e => {
      if (e.target?.closest?.('[data-music-control="true"]')) return
      if (cancelled || userMutedRef.current || musicPlayingRef.current) return
      tryAutoStart()
    }
    window.addEventListener('pointerdown', onFirstGesture, { passive: true })
    window.addEventListener('keydown', onFirstGesture, { passive: true })

    return () => {
      cancelled = true
      window.removeEventListener('pointerdown', onFirstGesture)
      window.removeEventListener('keydown', onFirstGesture)
      stopMusic()
    }
  }, [])
  const toggleMusic = () => {
    if (musicOn || musicPlayingRef.current) {
      userMutedRef.current = true
      stopMusic()
      setMusicOn(false)
      return
    }
    userMutedRef.current = false
    startMusic()
  }
  useEffect(()=>{ if(introDone) document.body.classList.add('intro-finished'); return()=>document.body.classList.remove('intro-finished') },[introDone])
  useEffect(()=>{
    const nextChapter = story[storyIndex + 1]
    if (nextChapter?.image) { const preload = new Image(); preload.src = nextChapter.image }
  },[storyIndex])
  useEffect(()=>{
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  },[])
  useEffect(()=>{
    if (typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const targets = document.querySelectorAll('.section-heading, .story-layout, .announcement-inner, .timeline-item, .map-card, .rsvp-intro, .rsvp-form')
    document.body.classList.add('reveal-ready')
    targets.forEach(el => el.classList.add('reveal'))
    const observer = new IntersectionObserver((entries)=>{
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' })
    targets.forEach(el => observer.observe(el))
    return () => {
      observer.disconnect()
      document.body.classList.remove('reveal-ready')
    }
  },[])
  useEffect(() => {
    const el = timelineRef.current
    if (!el) return
    let rafId = null
    const updateFill = () => {
      rafId = null
      const rect = el.getBoundingClientRect()
      const viewport = window.innerHeight || 800
      const start = viewport * 0.78
      const raw = (start - rect.top) / Math.max(rect.height, 1)
      const progress = Math.max(0, Math.min(1, raw))
      el.style.setProperty('--timeline-fill', `${(progress * 100).toFixed(1)}%`)
    }
    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(updateFill)
    }
    updateFill()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  const handleStoryTouchStart = e => { touchStartXRef.current = e.touches[0]?.clientX ?? null }
  const handleStoryTouchEnd = e => {
    if (touchStartXRef.current === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current
    const delta = endX - touchStartXRef.current
    touchStartXRef.current = null
    if (Math.abs(delta) < 42) return
    if (delta < 0) setStoryIndex(i => Math.min(story.length - 1, i + 1))
    else setStoryIndex(i => Math.max(0, i - 1))
  }
  const handleStoryKeyDown = e => {
    if (e.key === 'ArrowRight') setStoryIndex(i => Math.min(story.length - 1, i + 1))
    if (e.key === 'ArrowLeft') setStoryIndex(i => Math.max(0, i - 1))
  }
  const scrollTo = id => { document.getElementById(id)?.scrollIntoView({behavior:'smooth'});setMenuOpen(false) }
  const toggleFunction = title => {
    setForm(prev => {
      const exists = prev.selectedFunctions.includes(title)
      const next = exists
        ? prev.selectedFunctions.filter(t => t !== title)
        : [...prev.selectedFunctions, title]
      return { ...prev, selectedFunctions: next, unableToAttend: false }
    })
  }
  const toggleUnableToAttend = () => {
    setForm(prev => ({
      ...prev,
      unableToAttend: !prev.unableToAttend,
      selectedFunctions: !prev.unableToAttend ? [] : prev.selectedFunctions,
    }))
  }
  async function submitRsvp(e){
    e.preventDefault()
    setRsvpStatus('')
    setRsvpTone('')

    const cleanName = form.name.trim()
    const phoneDigits = normalizePhoneDigits(form.phone)
    const phoneKey = getPhoneKey(phoneDigits)

    if (cleanName.length < 2) {
      setRsvpTone('error')
      setRsvpStatus('Please enter your full name so we know who is responding.')
      return
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setRsvpTone('error')
      setRsvpStatus('Please enter a valid 10-digit mobile number.')
      return
    }
    if (!form.unableToAttend && form.selectedFunctions.length === 0) {
      setRsvpTone('error')
      setRsvpStatus('Please pick at least one function you will attend — or choose "Unable to attend".')
      return
    }

    const guestCount = form.unableToAttend ? 0 : Math.min(20, Math.max(1, Number(form.guestCount) || 1))
    const savedPhones = getSavedPhones()
    if (savedPhones.includes(phoneKey)) {
      setRsvpTone('error')
      setRsvpStatus('It looks like an RSVP was already submitted from this device using this phone number. To update your details, please contact the family directly.')
      return
    }

    if (!googleScriptUrl) {
      setRsvpTone('error')
      setRsvpStatus('RSVP is in preview mode. Please add VITE_GOOGLE_SCRIPT_URL (see google-apps-script/SETUP.md) to save responses to Google Sheets.')
      return
    }

    setRsvpBusy(true)
    try {
      const payload = {
        name: cleanName,
        phone: phoneDigits,
        guestCount,
        attending: !form.unableToAttend,
        functions: form.unableToAttend ? [] : form.selectedFunctions,
        message: form.message.trim(),
        inviteType,
        website: form.website, // honeypot spam field
      }
      // Using text/plain avoids CORS preflight issues with Google Apps Script Web Apps.
      const res = await fetch(googleScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        setRsvpTone('error')
        setRsvpStatus(data.error || 'We could not submit your RSVP right now. Please try again in a moment.')
        return
      }
      saveSubmittedPhone(phoneKey)
      setRsvpTone('success')
      setRsvpStatus('Thank you! Your RSVP has been saved.')
      setRsvpReceipt({
        name: cleanName,
        phone: phoneDigits,
        guestCount,
        attending: !form.unableToAttend,
        functions: form.unableToAttend ? ['Unable to attend'] : [...form.selectedFunctions],
        message: form.message.trim(),
      })
      setForm({name:'',phone:'',guestCount:1,selectedFunctions:[],unableToAttend:false,message:'',website:''})
    } catch {
      setRsvpTone('error')
      setRsvpStatus('Network issue while sending your RSVP. Please check your connection and try again.')
    } finally {
      setRsvpBusy(false)
    }
  }
  const nav=[['story','Our story'],['events','Celebrations'],['venue','The venues'],['rsvp','RSVP']]
  const coupleLabel = `${invite.first} & ${invite.second}`
  const visibleVenues = venues.filter(v => visibleEvents.some(e => v.eventIds.includes(e.id)))
  const day1Events = sectionEvents.filter(e=>e.id==='abhishek-grahsatak'||e.id==='reception')
  const day2Events = sectionEvents.filter(e=>e.id==='anjali-grahsatak'||e.id==='marriage')
  const activeDayLabels = dayLabels[inviteType]
  useEffect(() => {
    document.title = `${coupleLabel} — From a Friend Request to Forever`
  }, [coupleLabel])
  return <>
    <div className={`intro-screen ${introDone?'intro-hidden':''}`}><Palace/><Petals/><div className="intro-vignette"/><div className="intro-copy"><div className="eyebrow"><span/> A LOVE STORY IN SEVEN CHAPTERS <span/></div>{inviteeName&&<p className="intro-invitee">Dear <strong>{inviteeName}</strong>,</p>}<p className="intro-line">Some stories begin with a hello.<br/><em>Ours took a little longer...</em></p><div className="intro-names">{invite.first.toUpperCase()} <i>&</i><br/>{invite.second.toUpperCase()}</div><div className="intro-subtitle">FROM A FRIEND REQUEST TO FOREVER</div><button className="begin-btn" onClick={()=>{setIntroDone(true);window.scrollTo({top:0,left:0,behavior:'auto'})}}>Begin our story <ArrowRight size={16}/></button><button className="skip-btn" onClick={()=>{setIntroDone(true);setTimeout(()=>scrollTo('the-invitation'),120)}}>Skip intro <ArrowDown size={13}/></button></div><div className="intro-bottom">{invite.longDate} <span>✦</span> SURAT, INDIA</div></div>
    <header className={`site-header ${scrolled?'is-scrolled':''}`}><a className="brand" href="#top" onClick={e=>{e.preventDefault();scrollTo('top')}}><span>A <i>&</i> A</span><small>{invite.shortDate}</small></a><nav className={menuOpen?'nav-open':''}>{nav.map(([id,label])=><a key={id} href={`#${id}`} onClick={e=>{e.preventDefault();scrollTo(id)}}>{label}</a>)}</nav><div className="header-actions"><button type="button" className={`music-toggle ${musicOn?'is-playing':''}`} data-music-control="true" onClick={toggleMusic} aria-pressed={musicOn} title={musicOn?'Turn sound off':'Turn sound on'} aria-label={musicOn?'Turn sound off':'Turn sound on'}><SoundIcon active={musicOn}/></button><button className="menu-toggle" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle menu">{menuOpen?<X/>:<Menu/>}</button></div></header>
    <main id="top">
      <section className="hero" id="invitation"><div className="hero-pattern"/><div className="hero-copy"><div className="eyebrow"><span/> THE NEXT CHAPTER BEGINS <span/></div><p className="hero-kicker">A little hesitation. A birthday wish. A lifetime together.</p><h1>{invite.first} <i>&</i><br/>{invite.second}</h1><p className="hero-title">FROM A FRIEND REQUEST TO FOREVER</p><div className="hero-rule"><span>✦</span></div>{inviteeName&&<div className="hero-invitee-pill"><span>Dear</span> <strong>{inviteeName}</strong></div>}<p className="hero-invite">With the blessings of our families,<br/>we invite you to celebrate our wedding.</p><div className="hero-date">{invite.dateMode==='26'?<>26 <em>February</em> 2027</>:invite.dateMode==='27'?<>27 <em>February</em> 2027</>:<>26 <small>&</small> 27 <em>February</em> 2027</>}</div><p className="hero-place">SURAT · GUJARAT</p><div className="hero-countdown" aria-label="Countdown to the wedding">{remaining>0?<div className="hero-countdown-grid">{Object.entries(countdown).map(([label,value])=><div className="hero-count-unit" key={label}><strong>{String(value).padStart(2,'0')}</strong><span>{label}</span></div>)}</div>:<p className="countdown-celebrating">Happily celebrating forever ♡</p>}<span className="hero-countdown-note">{invite.countdownNote}</span></div><button className="discover-btn" onClick={()=>scrollTo('story')}>Discover our story <ArrowDown size={15}/></button></div><div className="hero-side-note">TWO HEARTS · ONE DESTINATION</div><div className="hero-bottom-flower">✿</div></section>
      <section className="story-section section-pad" id="story"><div className="section-heading"><span className="eyebrow">A STORY WORTH THE WAIT</span><h2>It started with a <i>friend request.</i></h2><p>Seven little chapters. One very big yes.</p></div><div className="story-layout" tabIndex={0} onKeyDown={handleStoryKeyDown}><div className="story-progress"><span>THE STORY</span><div className="progress-track"><i style={{'--story-progress':`${(storyIndex+1)/story.length*100}%`,height:`${(storyIndex+1)/story.length*100}%`}}/></div><strong>0{storyIndex+1}</strong><small>OF 07</small></div><div className="story-card" key={storyIndex} onTouchStart={handleStoryTouchStart} onTouchEnd={handleStoryTouchEnd}><div className="story-card-top"><span>{story[storyIndex].year}</span><span>CHAPTER {story[storyIndex].n}</span></div><div className="story-content"><div className="story-copy"><p className="story-place">{story[storyIndex].place}</p><h3>{story[storyIndex].title}</h3><p>{story[storyIndex].text}</p><div className="story-caption"><Sparkles size={14}/>{story[storyIndex].caption}</div></div><StoryVisual chapter={story[storyIndex]}/></div><div className="story-controls"><button onClick={()=>setStoryIndex(i=>Math.max(0,i-1))} disabled={storyIndex===0} aria-label="Previous chapter"><ArrowLeft/></button><div className="story-dots">{story.map((s,i)=><button key={s.n} className={i===storyIndex?'active':''} onClick={()=>setStoryIndex(i)} aria-label={`Go to chapter ${i+1}`}/>)}</div><button onClick={()=>setStoryIndex(i=>Math.min(story.length-1,i+1))} disabled={storyIndex===story.length-1} aria-label="Next chapter"><ArrowRight/></button></div><p className="story-swipe-hint">Swipe to read our story</p></div></div><div className="story-endline">And that, dear friends, is how a simple request became <i>forever.</i></div></section>
      <section className="announcement" id="the-invitation"><div className="announcement-inner"><span className="eyebrow">THE INVITATION</span><div className="ornament">✦　❋　✦</div><h2>Two journeys.<br/><i>One beautiful destination.</i></h2>{inviteeName?<p>Dear <strong>{inviteeName}</strong>, our next chapter begins.<br/>We'd be honoured to celebrate it with you!</p>:<p>And now, our next chapter begins.<br/>We'd be delighted to have you celebrate it with us!</p>}<div className="announcement-sign">{invite.first} <i>&</i> {invite.second}</div><span className="announcement-date">{invite.longDate} · SURAT</span></div></section>
      <section className="events-section section-pad" id="events">
        <div className="section-heading">
          <span className="eyebrow">SAVE THESE MOMENTS</span>
          <h2>{invite.eventsHeading} <i>of memories.</i></h2>
          <p>{invite.label} · All timings are Indian Standard Time (IST)</p>
        </div>
        <div className={`royal-timeline ${sectionEvents.length === 1 ? 'single-item' : ''}`} ref={timelineRef}>
          <div className="timeline-track" aria-hidden="true"><i /></div>
          {sectionEvents.map((ev, idx) => {
            const prev = sectionEvents[idx - 1]
            const showDayHeader = !prev || prev.date !== ev.date
            const label = ev.day === '26 FEB' ? activeDayLabels.day1 : activeDayLabels.day2
            return (
              <EventCard
                key={ev.id}
                event={ev}
                index={idx}
                coupleLabel={coupleLabel}
                showDayHeader={showDayHeader}
                dayLabel={label}
              />
            )
          })}
        </div>
        <p className="event-note"><Flower2 size={16}/> We can't wait to celebrate these special moments with you.</p>
      </section>
      <section className="venue-section section-pad" id="venue">
        <div className="section-heading">
          <span className="eyebrow">FIND YOUR WAY TO US</span>
          <h2>{invite.venueHeading} <i>One celebration.</i></h2>
          <p>{invite.venueSub}</p>
        </div>
        <div className={`maps-grid ${visibleVenues.length === 1 ? 'single-venue' : ''}`}>
          {visibleVenues.map(v => {
            const venueEvents = visibleEvents.filter(e => v.eventIds.includes(e.id))
            return (
              <article className="map-card" key={v.id}>
                <div className="map-card-head">
                  <div>
                    <span className="map-day-badge">{v.dateLabel}</span>
                    <h3>{v.name}</h3>
                  </div>
                  <span className="map-landmark">{v.landmark}</span>
                </div>
                <div className="map-card-events">
                  {venueEvents.map(ev => (
                    <span className="venue-event-pill" key={ev.id}>{ev.title} · {ev.time} IST</span>
                  ))}
                </div>
                <div className="map-frame-wrap">
                  <iframe
                    src={v.embedUrl}
                    title={`Google Maps preview for ${v.name}, Surat`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
                <div className="map-card-foot">
                  <p><MapPin size={15}/><span>{v.address}</span></p>
                  <a href={v.mapUrl} target="_blank" rel="noreferrer" className="map-open-btn">
                    <MapPin size={14}/> Get Directions in Google Maps <ArrowRight size={14}/>
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </section>
      <section className="rsvp-section section-pad" id="rsvp">
        <div className="rsvp-intro">
          <span className="eyebrow">KINDLY REPLY</span>
          <h2>Will you join us<br/>for <i>the celebrations?</i></h2>
          <p>Your presence will make our moments even more special. Pick the functions you can attend and tell us how many guests are joining.</p>
          <div className="rsvp-seal">WITH LOVE <Heart size={18} fill="currentColor"/> A & A</div>
        </div>
        {rsvpReceipt ? (
          <div className="rsvp-form rsvp-receipt" role="status">
            <div className="receipt-icon"><Check size={24}/></div>
            <h3>Thank you, <i>{rsvpReceipt.name}!</i></h3>
            <p className="receipt-sub">
              {rsvpReceipt.attending
                ? 'Your RSVP has been recorded. We cannot wait to celebrate with you!'
                : 'Thank you for letting us know. We will miss you and truly cherish your blessings.'}
            </p>
            <div className="receipt-summary">
              <div><span>Name</span><strong>{rsvpReceipt.name}</strong></div>
              <div><span>Phone</span><strong>{rsvpReceipt.phone}</strong></div>
              <div><span>Guest Count</span><strong>{rsvpReceipt.guestCount}</strong></div>
              <div><span>Functions</span><strong>{rsvpReceipt.functions.join(', ')}</strong></div>
              {rsvpReceipt.message && <div><span>Message</span><strong>{rsvpReceipt.message}</strong></div>}
            </div>
            <button type="button" className="submit-rsvp" onClick={() => { setRsvpReceipt(null); setRsvpStatus(''); setRsvpTone('') }}>
              Submit another response
            </button>
          </div>
        ) : (
          <form className="rsvp-form" onSubmit={submitRsvp} noValidate>
            <div className="form-heading">
              <span>YOUR RSVP</span>
              <small>{invite.label}</small>
            </div>
            {/* Honeypot anti-spam field — hidden from real guests */}
            <div className="rsvp-hp" aria-hidden="true">
              <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>setForm(p=>({...p,website:e.target.value}))}/></label>
            </div>
            <label className="field-label">
              Name <b>*</b>
              <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Enter your full name" required maxLength={100} autoComplete="name"/>
            </label>
            <label className="field-label">
              Phone <b>*</b>
              <input value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))} placeholder="10-digit mobile number" inputMode="tel" required maxLength={16} autoComplete="tel"/>
            </label>
            <div className="function-choices">
              <p className="field-label">Function Picker <b>*</b> <small>(select all you will attend)</small></p>
              <div className="function-picker-grid">
                {visibleEvents.map(ev => {
                  const selected = form.selectedFunctions.includes(ev.title)
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      aria-pressed={selected}
                      className={`fn-pick-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => toggleFunction(ev.title)}
                    >
                      <span className="fn-pick-check">{selected ? <Check size={14}/> : null}</span>
                      <span className="fn-pick-body">
                        <strong>{ev.title}</strong>
                        <small>{ev.day} · {ev.time} IST · {ev.venue}</small>
                      </span>
                    </button>
                  )
                })}
                <button
                  type="button"
                  aria-pressed={form.unableToAttend}
                  className={`fn-pick-card fn-decline ${form.unableToAttend ? 'is-selected' : ''}`}
                  onClick={toggleUnableToAttend}
                >
                  <span className="fn-pick-check">{form.unableToAttend ? <Check size={14}/> : null}</span>
                  <span className="fn-pick-body">
                    <strong>Unable to attend</strong>
                    <small>Sending our warmest wishes & blessings</small>
                  </span>
                </button>
              </div>
            </div>
            {!form.unableToAttend && (
              <div className="field-label guest-count-field">
                <span>Guest Counts <b>*</b> <small>(including yourself)</small></span>
                <div className="guest-stepper">
                  <button
                    type="button"
                    aria-label="Decrease guest count"
                    disabled={form.guestCount <= 1}
                    onClick={() => setForm(p => ({ ...p, guestCount: Math.max(1, (Number(p.guestCount) || 1) - 1) }))}
                  >−</button>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={form.guestCount}
                    onChange={e => setForm(p => ({ ...p, guestCount: e.target.value }))}
                    aria-label="Number of guests"
                  />
                  <button
                    type="button"
                    aria-label="Increase guest count"
                    disabled={form.guestCount >= 20}
                    onClick={() => setForm(p => ({ ...p, guestCount: Math.min(20, (Number(p.guestCount) || 1) + 1) }))}
                  >+</button>
                </div>
              </div>
            )}
            <label className="field-label">
              Message <small>(optional)</small>
              <textarea value={form.message} onChange={e=>setForm(p=>({...p,message:e.target.value}))} placeholder="Leave us a little wish or note..." rows="3" maxLength={500}/>
            </label>
            <button className="submit-rsvp" disabled={rsvpBusy}>
              {rsvpBusy ? 'Saving your RSVP...' : 'Submit RSVP'} <Send size={16}/>
            </button>
            {rsvpStatus && (
              <p className={`rsvp-feedback ${rsvpTone === 'success' ? 'success' : ''}`} role="status">
                {rsvpStatus}
              </p>
            )}
            <p className="privacy-note">
              Saved securely to our wedding guest sheet and shared privately with the families.
            </p>
          </form>
        )}
      </section>
      <footer className="site-footer"><div className="footer-flower">❋</div><span className="eyebrow">THE BEGINNING OF ALWAYS</span><h2>We saved you <i>a place.</i></h2><p>With love, laughter and grateful hearts,<br/>we can't wait to celebrate with you.</p><div className="footer-names">{invite.first} <i>&</i> {invite.second}</div><div className="footer-bottom"><span>{invite.longDate} · SURAT</span><span>MADE WITH ♡</span></div></footer>
    </main>
    <button
      type="button"
      className={`floating-sound-btn ${musicOn ? 'is-playing' : 'is-off'}`}
      data-music-control="true"
      onClick={toggleMusic}
      aria-pressed={musicOn}
      title={musicOn ? 'Turn music off' : 'Turn music on'}
      aria-label={musicOn ? 'Turn music off' : 'Turn music on'}
    >
      <EqualizerIcon active={musicOn} />
    </button>
  </>
}

createRoot(document.getElementById('root')).render(<App />)

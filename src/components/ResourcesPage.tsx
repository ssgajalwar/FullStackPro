import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Resource {
    name: string
    desc: string
    url: string
    badge: string
}

interface Category {
    title: string
    emoji: string
    color: string
    resources: Resource[]
}

// Extract hostname for Google favicon service
function faviconUrl(url: string) {
    try {
        const { hostname } = new URL(url)
        return `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`
    } catch {
        return ''
    }
}

const categories: Category[] = [
    {
        title: 'AI & Dev Tools',
        emoji: '🤖',
        color: '#a78bfa',
        resources: [
            { name: 'Cursor', desc: 'AI-first code editor. Autocomplete, chat, and edit with GPT-4.', url: 'https://cursor.sh', badge: 'Editor' },
            { name: 'GitHub Copilot', desc: 'AI pair programmer inside VS Code, JetBrains, and more.', url: 'https://github.com/features/copilot', badge: 'AI coding' },
            { name: 'Claude', desc: "Anthropic's powerful AI assistant for code and reasoning.", url: 'https://claude.ai', badge: 'AI chat' },
            { name: 'ChatGPT', desc: 'OpenAI GPT-4o for debugging, code generation, and learning.', url: 'https://chatgpt.com', badge: 'AI chat' },
            { name: 'Warp', desc: 'AI-powered terminal with command completion and history search.', url: 'https://www.warp.dev', badge: 'Terminal' },
            { name: 'Codeium', desc: 'Free AI code autocomplete that works in 70+ languages.', url: 'https://codeium.com', badge: 'Free AI' },
            { name: 'v0 by Vercel', desc: 'Generates React UI from natural language prompts instantly.', url: 'https://v0.dev', badge: 'UI gen' },
            { name: 'Perplexity', desc: 'AI-powered search with cited sources for technical questions.', url: 'https://perplexity.ai', badge: 'Research' },
            { name: 'Bolt.new', desc: 'Full-stack AI code generation — scaffold entire apps in seconds.', url: 'https://bolt.new', badge: 'App gen' },
            { name: 'Gemini', desc: "Google's multimodal AI — great for long context code reviews.", url: 'https://gemini.google.com', badge: 'AI chat' },
        ]
    },
    {
        title: 'Courses & Learning',
        emoji: '🎓',
        color: '#22d3ee',
        resources: [
            { name: 'The Odin Project', desc: 'Free full-stack curriculum. No fluff, real projects.', url: 'https://www.theodinproject.com', badge: 'Free' },
            { name: 'Frontend Masters', desc: 'Expert-led workshops on React, TS, Node, and more.', url: 'https://frontendmasters.com', badge: 'Paid' },
            { name: 'Fireship (YouTube)', desc: '100-second intros and deep dives on every modern web tech.', url: 'https://www.youtube.com/@Fireship', badge: 'Free' },
            { name: 'Scrimba', desc: 'Interactive coding courses — pause and edit the instructor code.', url: 'https://scrimba.com', badge: 'Interactive' },
            { name: 'Udemy', desc: 'Huge library of affordable courses — great for full-stack paths.', url: 'https://udemy.com', badge: 'Paid' },
            { name: 'freeCodeCamp', desc: 'Free 300-hour certifications in web dev, Python, ML, and more.', url: 'https://freecodecamp.org', badge: 'Free' },
            { name: 'CS50 (Harvard)', desc: "Harvard's intro to CS — the gold standard free CS course.", url: 'https://cs50.harvard.edu', badge: 'Free' },
            { name: 'roadmap.sh', desc: 'Community-sourced visual learning roadmaps for every dev role.', url: 'https://roadmap.sh', badge: 'Roadmaps' },
            { name: 'Egghead.io', desc: 'Short, dense video lessons from pro developers. React-heavy.', url: 'https://egghead.io', badge: 'Video' },
            { name: 'Zero to Mastery', desc: 'Comprehensive full-stack and Python courses with community.', url: 'https://zerotomastery.io', badge: 'Paid' },
        ]
    },
    {
        title: 'Hackathons & Competitions',
        emoji: '🏆',
        color: '#f97316',
        resources: [
            { name: 'Devpost', desc: 'Largest hackathon platform — find online & in-person events.', url: 'https://devpost.com', badge: 'Hackathon' },
            { name: 'MLH', desc: 'Major League Hacking — top student hackathon organization.', url: 'https://mlh.io', badge: 'Student' },
            { name: 'Hack Club', desc: 'Global network of teen hackers and coding clubs.', url: 'https://hackclub.com', badge: 'Community' },
            { name: 'Dev.to Hackathons', desc: 'Regular hackathons run by the DEV community with prizes.', url: 'https://dev.to/challenges', badge: 'Online' },
            { name: 'Google Summer of Code', desc: 'Paid open-source contribution program — 3 months, real mentors.', url: 'https://summerofcode.withgoogle.com', badge: 'Paid program' },
            { name: 'Codeforces', desc: 'Competitive programming contests. Great for algorithms training.', url: 'https://codeforces.com', badge: 'Competitive' },
            { name: 'AtCoder', desc: 'Japanese competitive programming platform. Excellent problem quality.', url: 'https://atcoder.jp', badge: 'Competitive' },
            { name: 'Lablab.ai', desc: 'Weekly AI hackathons with GPT, Stable Diffusion, and more.', url: 'https://lablab.ai', badge: 'AI Hackathon' },
            { name: 'HackerEarth', desc: 'Company-hosted hackathons and recruiting challenges.', url: 'https://hackerearth.com', badge: 'Recruiting' },
            { name: 'Kaggle Competitions', desc: 'ML & data science competitions. Cash prizes + global leaderboard.', url: 'https://kaggle.com/competitions', badge: 'ML/Data' },
        ]
    },
    {
        title: 'Blogs & Learning',
        emoji: '📖',
        color: '#34d399',
        resources: [
            { name: 'Josh W. Comeau', desc: 'The best CSS and React deep-dives on the internet.', url: 'https://joshwcomeau.com', badge: 'CSS/React' },
            { name: 'CSS-Tricks', desc: 'Comprehensive reference for CSS techniques and front-end skills.', url: 'https://css-tricks.com', badge: 'CSS' },
            { name: 'Syntax.fm', desc: 'Podcast by Wes Bos & Scott Tolinski. Full-stack dev topics.', url: 'https://syntax.fm', badge: 'Podcast' },
            { name: 'web.dev', desc: "Google's authoritative guide on modern web performance.", url: 'https://web.dev', badge: 'Performance' },
            { name: 'Overreacted', desc: "Dan Abramov's essays on React internals and philosophy.", url: 'https://overreacted.io', badge: 'React' },
            { name: 'ByteByteGo', desc: 'System design concepts explained visually. Newsletter + YT.', url: 'https://bytebytego.com', badge: 'System Design' },
            { name: 'Fireship.io', desc: 'Short, dense video tutorials on every modern web technology.', url: 'https://fireship.io', badge: 'Video' },
            { name: 'The Pragmatic Engineer', desc: "Gergely Orosz's newsletter on engineering careers and tech.", url: 'https://newsletter.pragmaticengineer.com', badge: 'Career' },
        ]
    },
    {
        title: 'Official Documentation',
        emoji: '📚',
        color: '#60a5fa',
        resources: [
            { name: 'React Docs', desc: 'The official React documentation — hooks-first approach.', url: 'https://react.dev', badge: 'React' },
            { name: 'FastAPI Docs', desc: 'The best API framework docs. Auto-generated OpenAPI included.', url: 'https://fastapi.tiangolo.com', badge: 'FastAPI' },
            { name: 'TypeScript Handbook', desc: 'Official TypeScript handbook from the Microsoft team.', url: 'https://typescriptlang.org/docs', badge: 'TypeScript' },
            { name: 'MDN Web Docs', desc: "Mozilla's reference for HTML, CSS, and JavaScript. Industry standard.", url: 'https://developer.mozilla.org', badge: 'HTML/CSS/JS' },
            { name: 'TailwindCSS Docs', desc: 'Complete utility class reference with live playground.', url: 'https://tailwindcss.com', badge: 'CSS' },
            { name: 'Vite Guide', desc: 'Fast build tool documentation — blazing HMR and plugins.', url: 'https://vitejs.dev', badge: 'Build tool' },
            { name: 'Pydantic Docs', desc: 'Data validation for Python with type hints. Used in FastAPI.', url: 'https://docs.pydantic.dev', badge: 'Python' },
            { name: 'SQLAlchemy', desc: 'Python SQL toolkit and ORM — the standard in Python backends.', url: 'https://sqlalchemy.org', badge: 'ORM' },
        ]
    },
    {
        title: 'Developer Tools',
        emoji: '🛠️',
        color: '#f59e0b',
        resources: [
            { name: 'VS Code', desc: "Microsoft's free code editor. Most popular IDE in the world.", url: 'https://code.visualstudio.com', badge: 'Editor' },
            { name: 'Postman', desc: 'GUI for testing API endpoints. Team collaboration built in.', url: 'https://postman.com', badge: 'API Testing' },
            { name: 'Docker', desc: 'Containerize your app and ship it anywhere consistently.', url: 'https://docker.com', badge: 'DevOps' },
            { name: 'Insomnia', desc: 'Open-source API client — lightweight Postman alternative.', url: 'https://insomnia.rest', badge: 'API Testing' },
            { name: 'TablePlus', desc: 'Modern native GUI for databases — Postgres, MySQL, SQLite.', url: 'https://tableplus.com', badge: 'Database' },
            { name: 'ngrok', desc: 'Expose localhost to the internet in one command. For webhooks.', url: 'https://ngrok.com', badge: 'Networking' },
            { name: 'Vercel', desc: 'Frontend cloud — deploy Next.js and React apps in seconds.', url: 'https://vercel.com', badge: 'Deployment' },
            { name: 'Railway', desc: 'Simple deployment for backends, databases, and full-stack apps.', url: 'https://railway.app', badge: 'Deployment' },
        ]
    },
    {
        title: 'Libraries & Frameworks',
        emoji: '📦',
        color: '#f472b6',
        resources: [
            { name: 'shadcn/ui', desc: 'Copy-paste React components built with Radix + Tailwind.', url: 'https://ui.shadcn.com', badge: 'Components' },
            { name: 'Zustand', desc: 'Tiny 8KB state management with a simple hook-based API.', url: 'https://zustand-demo.pmnd.rs', badge: 'State' },
            { name: 'TanStack Query', desc: 'Server state management — caching, sync, background updates.', url: 'https://tanstack.com/query', badge: 'Data fetching' },
            { name: 'Framer Motion', desc: 'Production-ready animation library for React. Simple, powerful.', url: 'https://framer.com/motion', badge: 'Animation' },
            { name: 'Zod', desc: 'TypeScript-first schema validation with static type inference.', url: 'https://zod.dev', badge: 'Validation' },
            { name: 'Prisma', desc: 'Next-gen ORM for TypeScript. Auto-generated types, migrations.', url: 'https://prisma.io', badge: 'ORM' },
            { name: 'tRPC', desc: 'End-to-end typesafe APIs without schemas or code generation.', url: 'https://trpc.io', badge: 'API' },
            { name: 'Storybook', desc: 'Build and document UI components in isolation.', url: 'https://storybook.js.org', badge: 'UI Dev' },
        ]
    },
    {
        title: 'Job Platforms',
        emoji: '💼',
        color: '#4ade80',
        resources: [
            { name: 'LinkedIn Jobs', desc: 'Largest professional network. Most companies post here first.', url: 'https://linkedin.com/jobs', badge: 'All roles' },
            { name: 'Wellfound (AngelList)', desc: 'Startup-focused jobs. Equity, salary, and role info upfront.', url: 'https://wellfound.com', badge: 'Startups' },
            { name: 'Toptal', desc: 'Elite freelance network. Top 3% of applicants. High pay.', url: 'https://toptal.com', badge: 'Freelance' },
            { name: 'Remotive', desc: 'Hand-curated remote jobs in tech. Updated daily.', url: 'https://remotive.com', badge: 'Remote' },
            { name: 'We Work Remotely', desc: 'The largest remote work community. Tech-heavy listings.', url: 'https://weworkremotely.com', badge: 'Remote' },
            { name: 'Y Combinator Jobs', desc: 'Jobs at YC-backed startups. Curated and high quality.', url: 'https://ycombinator.com/jobs', badge: 'Startups' },
            { name: 'levels.fyi', desc: 'Compare salaries across FAANG and tech companies precisely.', url: 'https://levels.fyi', badge: 'Salaries' },
            { name: 'Glassdoor', desc: 'Company reviews, interview experiences, and salary data.', url: 'https://glassdoor.com', badge: 'Reviews' },
        ]
    },
    {
        title: 'Design Resources',
        emoji: '🎨',
        color: '#fb923c',
        resources: [
            { name: 'Figma', desc: 'Industry-standard collaborative design tool. Free tier available.', url: 'https://figma.com', badge: 'Design' },
            { name: 'Dribbble', desc: 'Design inspiration from top designers worldwide.', url: 'https://dribbble.com', badge: 'Inspiration' },
            { name: 'Coolors', desc: 'Generate beautiful color palettes in seconds.', url: 'https://coolors.co', badge: 'Colors' },
            { name: 'Heroicons', desc: 'Beautiful hand-crafted SVG icons from the Tailwind team.', url: 'https://heroicons.com', badge: 'Icons' },
            { name: 'Unsplash', desc: 'Free high-resolution photos for projects. No attribution needed.', url: 'https://unsplash.com', badge: 'Images' },
            { name: 'Google Fonts', desc: '1,500+ free web fonts. Just link and use.', url: 'https://fonts.google.com', badge: 'Typography' },
            { name: 'Lucide Icons', desc: 'Beautiful, consistent open-source icons. React-ready package.', url: 'https://lucide.dev', badge: 'Icons' },
            { name: 'Lottie Files', desc: 'Lightweight animations for any platform — JSON based.', url: 'https://lottiefiles.com', badge: 'Animation' },
        ]
    },
    {
        title: 'Practice & Challenges',
        emoji: '🧠',
        color: '#38bdf8',
        resources: [
            { name: 'LeetCode', desc: 'The go-to for coding interviews. 3,000+ algorithmic problems.', url: 'https://leetcode.com', badge: 'Algorithms' },
            { name: 'HackerRank', desc: 'Practice problems, certifications, and company assessments.', url: 'https://hackerrank.com', badge: 'Practice' },
            { name: 'Exercism', desc: 'Free, mentor-reviewed exercises in 70+ languages.', url: 'https://exercism.org', badge: 'Mentored' },
            { name: 'Frontend Mentor', desc: 'Real-world frontend challenges with professional designs.', url: 'https://frontendmentor.io', badge: 'Frontend' },
            { name: 'CodeWars', desc: 'Level up with kata challenges in your language of choice.', url: 'https://codewars.com', badge: 'Fun' },
            { name: 'Advent of Code', desc: 'Annual programming puzzles — beloved by the dev community.', url: 'https://adventofcode.com', badge: 'Puzzles' },
            { name: 'Project Euler', desc: 'Mathematical computational problems. Great for Python practice.', url: 'https://projecteuler.net', badge: 'Math' },
            { name: 'GreatFrontEnd', desc: 'System design and UI coding interview prep for frontend devs.', url: 'https://greatfrontend.com', badge: 'Interview' },
        ]
    },
]

const T = {
    bg: '#121212', surface: '#18181b', card: '#1e1e1e', border: '#27272a',
    accent: '#ffe300', text: '#ffffff', muted: '#a1a1aa',
    fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
}

function FaviconIcon({ url, fallback, accentColor }: { url: string; fallback: string; accentColor: string }) {
    const [errored, setErrored] = useState(false)
    const src = faviconUrl(url)
    return (
        <div style={{
            width: 38, height: 38, borderRadius: 10, flexShrink: 0,
            background: `${accentColor}18`, border: `1px solid ${accentColor}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
            {!errored && src ? (
                <img src={src} alt="" width={20} height={20}
                    style={{ imageRendering: 'auto', objectFit: 'contain' }}
                    onError={() => setErrored(true)} />
            ) : (
                <span style={{ fontSize: 18, lineHeight: 1 }}>{fallback}</span>
            )}
        </div>
    )
}

// Simple stable emoji fallback based on category first char
const FALLBACK_EMOJI: Record<string, string> = {
    'AI & Dev Tools': '🤖', 'Courses & Learning': '🎓', 'Hackathons & Competitions': '🏆',
    'Blogs & Learning': '📖', 'Official Documentation': '📚', 'Developer Tools': '🛠️',
    'Libraries & Frameworks': '📦', 'Job Platforms': '💼', 'Design Resources': '🎨',
    'Practice & Challenges': '🧠',
}

function ResourceCard({ r, accentColor, categoryTitle }: { r: Resource; accentColor: string; categoryTitle: string }) {
    const [hov, setHov] = useState(false)
    return (
        <a href={r.url} target="_blank" rel="noreferrer"
            onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
            style={{
                display: 'block', textDecoration: 'none',
                background: hov ? `${accentColor}0a` : T.card,
                border: `1.5px solid ${hov ? accentColor : T.border}`,
                borderRadius: 14, padding: '16px 18px',
                transition: 'all 0.15s', cursor: 'pointer',
                boxShadow: hov ? `0 4px 24px ${accentColor}1a` : 'none',
                transform: hov ? 'translateY(-2px)' : 'translateY(0)',
            }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <FaviconIcon url={r.url} fallback={FALLBACK_EMOJI[categoryTitle] ?? '🔗'} accentColor={accentColor} />
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5, flexWrap: 'wrap' }}>
                        <span style={{ color: T.text, fontWeight: 700, fontSize: 14, fontFamily: T.fontFamily }}>{r.name}</span>
                        <span style={{
                            fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                            background: `${accentColor}20`, color: accentColor, border: `1px solid ${accentColor}35`,
                            fontFamily: T.fontFamily, letterSpacing: '0.04em', whiteSpace: 'nowrap',
                        }}>{r.badge}</span>
                    </div>
                    <p style={{ color: T.muted, fontSize: 12, lineHeight: 1.55, margin: 0, fontFamily: T.fontFamily }}>{r.desc}</p>
                </div>
                <span style={{
                    color: hov ? accentColor : '#3f3f46', fontSize: 14,
                    transition: 'color 0.15s, transform 0.15s', flexShrink: 0,
                    transform: hov ? 'translate(2px,-2px)' : 'translate(0,0)',
                }}>↗</span>
            </div>
        </a>
    )
}

const VISIBLE_PILLS = 5

function FilterBar({ filters, activeFilter, onSelect }: {
    filters: string[]; activeFilter: string; onSelect: (f: string) => void
}) {
    const [showModal, setShowModal] = useState(false)
    const shown = filters.slice(0, VISIBLE_PILLS + 1) // first N+1 (incl 'All')
    const hidden = filters.slice(VISIBLE_PILLS + 1)   // rest go in modal

    // close on Escape
    useEffect(() => {
        const h = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowModal(false) }
        window.addEventListener('keydown', h)
        return () => window.removeEventListener('keydown', h)
    }, [])

    const Pill = ({ f }: { f: string }) => {
        const cat = categories.find(c => c.title === f)
        const isActive = activeFilter === f
        return (
            <button onClick={() => { onSelect(f); setShowModal(false) }} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 14px', borderRadius: 20,
                border: `1px solid ${isActive ? (cat?.color ?? T.accent) : T.border}`,
                background: isActive ? (cat?.color ?? T.accent) + '22' : T.card,
                color: isActive ? (cat?.color ?? T.accent) : T.muted,
                fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: T.fontFamily,
                transition: 'all 0.15s', whiteSpace: 'nowrap',
            }}>
                <span>{cat ? cat.emoji : '✨'}</span> {f}
            </button>
        )
    }

    return (
        <>
            <div style={{ padding: '24px 32px 0', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {shown.map(f => <Pill key={f} f={f} />)}
                {hidden.length > 0 && (
                    <button onClick={() => setShowModal(true)} style={{
                        padding: '7px 14px', borderRadius: 20,
                        border: `1px solid ${T.border}`, background: T.card,
                        color: T.accent, fontWeight: 700, fontSize: 12,
                        cursor: 'pointer', fontFamily: T.fontFamily,
                        display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.15s',
                    }}>
                        ···&nbsp;{hidden.length} more
                    </button>
                )}
            </div>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={() => setShowModal(false)}
                        style={{
                            position: 'fixed', inset: 0, zIndex: 1000,
                            background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
                        }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 16 }}
                            transition={{ duration: 0.2 }}
                            onClick={e => e.stopPropagation()}
                            style={{
                                background: T.surface, border: `1px solid ${T.border}`,
                                borderRadius: 20, padding: 28, width: '100%', maxWidth: 560,
                                maxHeight: '80vh', overflowY: 'auto',
                            }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <h3 style={{ color: T.text, fontFamily: T.fontFamily, fontWeight: 900, fontSize: 17, margin: 0 }}>All Categories</h3>
                                <button onClick={() => setShowModal(false)} style={{
                                    background: T.card, border: `1px solid ${T.border}`, borderRadius: 8,
                                    color: T.muted, padding: '4px 12px', cursor: 'pointer', fontSize: 13, fontFamily: T.fontFamily,
                                }}>✕ Close</button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                {filters.map(f => {
                                    const cat = categories.find(c => c.title === f)
                                    const isActive = activeFilter === f
                                    return (
                                        <button key={f} onClick={() => { onSelect(f); setShowModal(false) }} style={{
                                            display: 'flex', alignItems: 'center', gap: 10,
                                            padding: '12px 16px', borderRadius: 12, textAlign: 'left',
                                            border: `1.5px solid ${isActive ? (cat?.color ?? T.accent) : T.border}`,
                                            background: isActive ? (cat?.color ?? T.accent) + '18' : T.card,
                                            color: isActive ? (cat?.color ?? T.accent) : T.text,
                                            fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: T.fontFamily,
                                            transition: 'all 0.12s',
                                        }}>
                                            <span style={{ fontSize: 20 }}>{cat ? cat.emoji : '✨'}</span>
                                            <span style={{ flexShrink: 1 }}>{f}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}

export default function ResourcesPage() {
    const [activeFilter, setActiveFilter] = useState<string>('All')
    const filters = ['All', ...categories.map(c => c.title)]
    const visible = activeFilter === 'All' ? categories : categories.filter(c => c.title === activeFilter)
    const total = categories.reduce((s, c) => s + c.resources.length, 0)

    return (
        <div style={{ minHeight: '100vh', background: T.bg, fontFamily: T.fontFamily, paddingBottom: 80 }}>
            {/* Hero */}
            <div style={{
                background: 'linear-gradient(160deg, #121212 0%, #18181b 55%, #121212 100%)',
                borderBottom: `1px solid ${T.border}`, padding: '60px 40px 50px',
                textAlign: 'center',
            }}>
                <div style={{
                    display: 'inline-block', background: `${T.accent}15`, border: `1px solid ${T.accent}30`,
                    borderRadius: 8, padding: '5px 16px', marginBottom: 20,
                    color: T.accent, fontSize: 11, fontWeight: 800, letterSpacing: '0.12em',
                }}>🔗 CURATED RESOURCES</div>
                <h1 style={{
                    color: T.text, fontSize: 'clamp(1.8rem, 5vw, 3.2rem)', fontWeight: 900,
                    margin: '0 0 14px', letterSpacing: '-0.03em', lineHeight: 1.1,
                }}>
                    Your <span style={{ color: T.accent }}>Full-Stack</span> Toolkit
                </h1>
                <p style={{ color: T.muted, fontSize: 17, maxWidth: 520, margin: '0 auto 28px', lineHeight: 1.6, fontWeight: 500 }}>
                    Hand-picked tools, courses, hackathons, and platforms to accelerate your dev journey.
                </p>
                <div style={{ color: T.muted, fontSize: 13, fontWeight: 600 }}>
                    <span style={{ color: T.accent, fontWeight: 800 }}>{total}</span> resources across&nbsp;
                    <span style={{ color: T.accent, fontWeight: 800 }}>{categories.length}</span> categories
                </div>
            </div>

            {/* Filter pills */}
            <FilterBar
                filters={filters}
                activeFilter={activeFilter}
                onSelect={setActiveFilter}
            />

            {/* Grid */}
            <div style={{ padding: '36px 32px', maxWidth: 1400, margin: '0 auto' }}>
                <AnimatePresence mode="popLayout">
                    {visible.map(category => (
                        <motion.div key={category.title}
                            layout
                            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.22 }}
                            style={{ marginBottom: 48 }}>
                            {/* Category header */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                                <div style={{
                                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                                    background: `${category.color}18`, border: `1px solid ${category.color}40`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19,
                                }}>{category.emoji}</div>
                                <div>
                                    <h2 style={{ color: T.text, fontSize: 19, fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>
                                        {category.title}
                                    </h2>
                                    <p style={{ color: T.muted, fontSize: 11, margin: 0, fontWeight: 600 }}>
                                        {category.resources.length} resources
                                    </p>
                                </div>
                                <div style={{ flex: 1, height: 1, background: `linear-gradient(to right, ${category.color}40, transparent)`, marginLeft: 8 }} />
                            </div>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                                gap: 12,
                            }}>
                                {category.resources.map(r => (
                                    <ResourceCard key={r.name} r={r} accentColor={category.color} categoryTitle={category.title} />
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    )
}

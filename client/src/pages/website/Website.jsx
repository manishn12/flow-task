import { useRef, useCallback, useState } from 'react';
import { Play, LayoutDashboard, CalendarDays, Users, BarChart2, Settings, Columns3, ShieldCheck, Bell, ChevronDown } from 'lucide-react';
import Header from '@websiteComponents/Header/Header';
import Footer from '@websiteComponents/Footer/Footer';
import Pricing from '@websiteComponents/Pricing/Pricing';
import { APP_ROUTES } from '@utils/env';
import styles from './Website.module.scss';

const MOCK_SIDEBAR = [
  { icon: LayoutDashboard, label: 'Boards',   active: true },
  { icon: CalendarDays,    label: 'Timeline',  active: false },
  { icon: Users,           label: 'Members',   active: false },
  { icon: BarChart2,       label: 'Reports',   active: false },
  { icon: Settings,        label: 'Settings',  active: false },
];

const MOCK_COLUMNS = [
  {
    title: 'To Do',
    count: 2,
    cards: [
      { tag: 'Design', pts: '3 pts', wide: true },
      { tag: 'API',    pts: '5 pts', wide: false },
    ],
  },
  {
    title: 'In Progress',
    count: 1,
    cards: [
      { tag: 'QA', pts: '2 pts', wide: true },
    ],
  },
  {
    title: 'Done',
    count: 2,
    cards: [
      { tag: 'Design', pts: '8 pts', wide: false },
      { tag: 'API',    pts: '1 pt',  wide: true },
    ],
  },
];

const TESTIMONIALS = [
  {
    quote: "FlowTask replaced three tools for us. Our sprint planning went from a 2-hour meeting to 20 minutes.",
    name: "Priya Mehta",
    role: "Engineering Manager · Razorpay",
    avatar: 15,
  },
  {
    quote: "The role-based permissions are exactly what we needed. Clients can view progress without touching anything they shouldn't.",
    name: "James Okafor",
    role: "CTO · Stackline",
    avatar: 53,
  },
  {
    quote: "Best kanban tool we've tried. Fast, clean, and doesn't get in your way.",
    name: "Sofia Lindqvist",
    role: "Product Lead · Driftr",
    avatar: 44,
  },
];

const FAQS = [
  {
    q: "Is FlowTask really free?",
    a: "Yes — the Free tier is free forever. No credit card, no trial period. You get up to 3 projects and 5 members per project with no hidden limits.",
  },
  {
    q: "Can I upgrade or downgrade anytime?",
    a: "Absolutely. You can switch plans at any time. Upgrades are prorated; downgrades take effect at the next billing cycle.",
  },
  {
    q: "How does role-based access work?",
    a: "Each project has three roles — Admin, Editor, and Viewer. Admins manage members and settings, Editors create and update tasks, Viewers can only read. You assign roles per project, not globally.",
  },
  {
    q: "Does FlowTask support real-time collaboration?",
    a: "Yes. Board changes sync live for all members via WebSocket. No page refresh needed — you see updates the moment they happen.",
  },
  {
    q: "Where is my data stored?",
    a: "Data is stored on AWS in your chosen region (US or EU). We never sell your data or use it for training models.",
  },
];

const FEATURES = [
  {
    icon: Columns3,
    title: 'Kanban Boards',
    desc: 'Drag tasks across columns, set priorities, and watch progress update live for everyone on the team.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based Access',
    desc: 'Give admins, editors, and viewers exactly the permissions they need — nothing more, nothing less.',
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    desc: 'Get pinged only when it matters — mentions, due dates, and blockers — and mute the rest.',
  },
];

const DashboardMockup = () => {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [returning, setReturning] = useState(false);

  const handleMouseMove = useCallback((e) => {
    const el = ref.current;
    if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5;
    const y = (e.clientY - top) / height - 0.5;
    setReturning(false);
    setTilt({ x: +(x * 14).toFixed(2), y: +(-y * 10).toFixed(2) });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setReturning(true);
    setTilt({ x: 0, y: 0 });
  }, []);

  const tiltStyle = {
    transform: `perspective(900px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale(${tilt.x === 0 && tilt.y === 0 ? 1 : 1.02})`,
    transition: returning ? 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)' : 'transform 0.08s ease-out',
  };

  return (
  <div ref={ref} className={styles.mockupWrap} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
  <div className={styles.mockup} style={tiltStyle}>
    <div className={styles.mockBar}>
      <span className={styles.mockDot} />
      <span className={styles.mockDot} />
      <span className={styles.mockDot} />
      <span className={styles.mockTitle}>flowtask.app/board</span>
    </div>
    <div className={styles.mockBody}>
      <aside className={styles.mockSide}>
        {MOCK_SIDEBAR.map(({ icon: Icon, label, active }) => (
          <div key={label} className={`${styles.mockSideItem} ${active ? styles.active : ''}`}>
            <Icon size={13} strokeWidth={1.6} />
            {label}
          </div>
        ))}
      </aside>
      <div className={styles.mockMain}>
        <div className={styles.mockCols}>
          {MOCK_COLUMNS.map(col => (
            <div key={col.title} className={styles.mockCol}>
              <div className={styles.mockColHead}>
                <span>{col.title}</span>
                <span className={styles.mockColCount}>{col.count}</span>
              </div>
              {col.cards.map((card, i) => (
                <div key={i} className={styles.mockCard}>
                  <span className={styles.mockTag}>{card.tag}</span>
                  <div className={styles.mockLine} />
                  {card.wide && <div className={`${styles.mockLine} ${styles.short}`} />}
                  <div className={styles.mockMeta}>
                    <span className={styles.mockAvatar} />
                    <span className={styles.mockPts}>{card.pts}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
  </div>
  );
};

const FaqItem = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`${styles.faqItem} ${open ? styles.faqOpen : ''}`}>
      <button className={styles.faqQ} onClick={() => setOpen(o => !o)}>
        {q}
        <ChevronDown size={16} strokeWidth={2} className={styles.faqChevron} />
      </button>
      {open && <p className={styles.faqA}>{a}</p>}
    </div>
  );
};

const Website = () => (
  <div className={styles.page}>
    <Header />

    <main>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <div className={styles.heroGrid}>
            <div className={styles.heroContent}>
              <span className={styles.pill}>
                <span className={styles.pillBadge}>New</span>
                Real-time board sync
              </span>
              <h1 className={styles.h1}>
                Manage your team's work, your way
              </h1>
              <p className={styles.sub}>
                FlowTask brings boards, permissions, and notifications into one fast workspace — so your team ships without the busywork.
              </p>
              <div className={styles.heroCta}>
                <a href={APP_ROUTES.signup} className={styles.btnPrimary}>Get Started Free</a>
                <button className={styles.btnOutline}>
                  <Play size={15} fill="currentColor" strokeWidth={0} />
                  Watch Demo
                </button>
              </div>
              <div className={styles.trust}>
                <div className={styles.avatars}>
                  {[11, 32, 47, 68, 70].map(i => (
                    <img key={i} src={`https://i.pravatar.cc/32?img=${i}`} alt="" className={styles.avatar} />
                  ))}
                </div>
                Trusted by 12,000+ teams
              </div>
            </div>

            <DashboardMockup />
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────── */}
      <section className={styles.features} id="features">
        <div className={styles.wrap}>
          <div className={styles.featHead}>
            <p className={styles.eyebrow}>{'// EVERYTHING IN ONE PLACE'}</p>
            <h2 className={styles.h2}>Built for how teams actually work</h2>
            <p className={styles.featSub}>Plan, assign, and stay in sync without juggling five different tools.</p>
          </div>
          <div className={styles.featGrid}>
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className={styles.featCard}>
                <div className={styles.featIcon}>
                  <Icon size={19} strokeWidth={1.8} />
                </div>
                <h3 className={styles.featTitle}>{title}</h3>
                <p className={styles.featDesc}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Pricing />

      {/* ── Testimonials ───────────────────────────────────── */}
      <section className={styles.testimonials}>
        <div className={styles.wrap}>
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>{'// WHAT TEAMS SAY'}</p>
            <h2 className={styles.h2}>Loved by teams who ship</h2>
          </div>
          <div className={styles.testimonialGrid}>
            {TESTIMONIALS.map(({ quote, name, role, avatar }) => (
              <div key={name} className={styles.testimonialCard}>
                <p className={styles.testimonialQuote}>"{quote}"</p>
                <div className={styles.testimonialAuthor}>
                  <img src={`https://i.pravatar.cc/40?img=${avatar}`} alt={name} className={styles.testimonialAvatar} />
                  <div>
                    <div className={styles.testimonialName}>{name}</div>
                    <div className={styles.testimonialRole}>{role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────── */}
      <section className={styles.faq} id="faq">
        <div className={styles.wrap}>
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>{'// COMMON QUESTIONS'}</p>
            <h2 className={styles.h2}>Everything you need to know</h2>
          </div>
          <div className={styles.faqList}>
            {FAQS.map(({ q, a }) => (
              <FaqItem key={q} q={q} a={a} />
            ))}
          </div>
        </div>
      </section>
    </main>

    <Footer />
  </div>
);

export default Website;

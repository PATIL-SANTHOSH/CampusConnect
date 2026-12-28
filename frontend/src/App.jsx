import { useState } from 'react'
import './App.css'

const eventTypes = [
  { title: 'Cultural', description: 'Festivals, arts & more', icon: '🎭', tone: 'rose' },
  { title: 'Technical', description: 'Hackathons, workshops', icon: '⌘', tone: 'gold' },
  { title: 'Sports', description: 'Games, competitions', icon: '🏆', tone: 'rose' },
]

const steps = [
  { title: 'Explore Events', description: 'Find events that interest you.', icon: '⌕' },
  { title: 'Join a Team', description: 'Be a part of an amazing team.', icon: '♟' },
  { title: 'Make it Happen', description: 'Turn ideas into achievements.', icon: '➤' },
]

function PortalLogin({ role }) {
  const title = role === 'admin' ? 'Administration' : role === 'event-manager' ? 'Event Manager' : 'Student'
  const description = role === 'student' ? 'Sign in to explore events and volunteer opportunities.' : role === 'event-manager' ? 'Sign in to manage your assigned campus events.' : 'Sign in to oversee CampusConnect.'
  return (
    <div className="portal-page">
      <header className="portal-topbar">
        <a className="brand" href="/"><img className="brand-logo" src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" /><span className="brand-copy"><strong>RGUKT Ongole</strong><small>CampusConnect</small></span></a>
        <a className="portal-back" href="/">← Back to Home</a>
      </header>
      <main className="portal-main"><section className="portal-card">
        <div className="portal-emblem"><img src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" /></div>
        <div className="section-kicker">CAMPUSCONNECT PORTAL</div><h1>{title} Login</h1><p className="portal-subtitle">{description}</p>
        <form className="portal-form" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="portal-email">Email address</label><input id="portal-email" type="email" placeholder="Enter your email address" required />
          <label htmlFor="portal-password">Password</label><input id="portal-password" type="password" placeholder="Enter your password" required />
          <div className="portal-form-meta"><label className="remember-label"><input type="checkbox" /> Remember me</label><a href="mailto:campusconnect@rgukt.ac.in?subject=Password%20assistance">Forgot password?</a></div>
          <button className="button button-primary portal-submit" type="submit">Login to {title} →</button>
        </form>
        <p className="portal-demo-note">Authentication will be enabled after Supabase integration.</p>
      </section></main><footer className="portal-footer">© {new Date().getFullYear()} CampusConnect · RGUKT Ongole</footer>
    </div>
  )
}

const dashboardContent = {
  student: {
    label: 'Student Portal', title: 'Welcome back, Student', subtitle: 'Your campus life, all in one place.',
    nav: ['Overview', 'Explore Events', 'My Applications', 'My Team', 'Notifications'],
    stats: [['Upcoming Events', '06'], ['My Applications', '02'], ['Tasks Pending', '03']],
    heading: 'Discover what’s happening', description: 'Explore campus events and find opportunities to participate.',
    cards: [['Explore Events', 'Find events and apply to volunteer teams.', 'Browse events'], ['My Applications', 'Track the status of your volunteer applications.', 'View applications'], ['Notifications', 'Stay updated with approvals, tasks and announcements.', 'Open notifications']]
  },
  'event-manager': {
    label: 'Event Manager Portal', title: 'Event Manager Dashboard', subtitle: 'Plan events and coordinate your teams.',
    nav: ['Overview', 'My Events', 'Volunteer Applications', 'Teams', 'Notifications'],
    stats: [['Assigned Events', '02'], ['Applications', '24'], ['Active Teams', '05']],
    heading: 'Manage your events', description: 'Everything you need to coordinate volunteers and deliver successful events.',
    cards: [['My Events', 'View and update the events assigned to you.', 'Manage events'], ['Volunteer Applications', 'Review student applications and manage approvals.', 'Review applications'], ['Teams & Team Heads', 'Create teams, assign volunteers and appoint Team Heads.', 'Manage teams']]
  },
  admin: {
    label: 'Administration Portal', title: 'Admin Dashboard', subtitle: 'Oversee events and manage CampusConnect.',
    nav: ['Overview', 'Events', 'Event Managers', 'Users', 'Platform Settings'],
    stats: [['Total Events', '08'], ['Event Managers', '05'], ['Registered Students', '1,240']],
    heading: 'Platform overview', description: 'Manage campus events, assign Event Managers and monitor platform activity.',
    cards: [['Create an Event', 'Set up a new campus event and assign its managers.', 'Create event'], ['Event Managers', 'Create accounts and assign managers to events.', 'Manage managers'], ['User Management', 'Oversee student and staff accounts.', 'Manage users']]
  }
}

function RoleDashboard({ role }) {
  const data = dashboardContent[role]
  const [active, setActive] = useState('Overview')
  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <a className="dashboard-brand" href="/"><img src="/campusconnect-logo.png" alt="RGUKT Ongole" /><span><strong>CampusConnect</strong><small>RGUKT Ongole</small></span></a>
        <div className="dashboard-role-label">{data.label}</div>
        <nav className="dashboard-nav">{data.nav.map((item, index) => <button key={item} className={active === item ? 'active' : ''} onClick={() => setActive(item)}><span>{['⌂','▦','♧','♙','⚙'][index]}</span>{item}</button>)}</nav>
        <a className="dashboard-logout" href="/">← Back to Home</a>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-topbar"><div><span className="dashboard-eyebrow">RGUKT ONGOLE · CAMPUSCONNECT</span><h1>{data.title}</h1></div><div className="dashboard-user"><span className="dashboard-avatar">{role === 'student' ? 'S' : role === 'admin' ? 'A' : 'E'}</span><span><strong>{role === 'student' ? 'Student' : role === 'admin' ? 'Administrator' : 'Event Manager'}</strong><small>{data.label}</small></span></div></header>
        <section className="dashboard-welcome"><div><span className="section-kicker">{active.toUpperCase()}</span><h2>{active === 'Overview' ? data.title : active}</h2><p>{active === 'Overview' ? data.subtitle : 'This section will be connected to the CampusConnect backend.'}</p></div><span className="welcome-decoration">✦</span></section>
        {active === 'Overview' ? (
        <>
          <section className="dashboard-stats">{data.stats.map(([label, value]) => <article className="dashboard-stat" key={label}><span>{label}</span><strong>{value}</strong></article>)}</section>
          <section className="dashboard-section-heading"><div><h2>{data.heading}</h2><p>{data.description}</p></div></section>
          <section className="dashboard-action-grid">{data.cards.map(([title, description, action], index) => <article className="dashboard-action-card" key={title}><span className="dashboard-action-icon">{['✦','▤','♧'][index]}</span><h3>{title}</h3><p>{description}</p><button onClick={() => setActive(data.nav[index + 1] || data.nav[0])}>{action} →</button></article>)}</section>
        </>
        ) : (
        <section className="dashboard-placeholder"><span>✦</span><h2>{active}</h2><p>{data.label} features for this section will be built next.</p></section>
        )}
        <footer className="dashboard-footer">© {new Date().getFullYear()} CampusConnect · RGUKT Ongole</footer>
      </main>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const path = window.location.pathname.replace(/\/$/, '')
  if (path === '/student-login') return <PortalLogin role="student" />
  if (path === '/event-manager-login') return <PortalLogin role="event-manager" />
  if (path === '/admin-login') return <PortalLogin role="admin" />
  if (path === '/student-dashboard') return <RoleDashboard role="student" />
  if (path === '/event-manager-dashboard') return <RoleDashboard role="event-manager" />
  if (path === '/admin-dashboard') return <RoleDashboard role="admin" />

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="CampusConnect home">
          <img className="brand-logo" src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" />
          <span className="brand-copy"><strong>RGUKT Ongole</strong><small>CampusConnect</small></span>
        </a>
        <button className="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /><span /></button>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a href="#about" onClick={closeMenu}>About</a><a href="#events" onClick={closeMenu}>Explore Events</a><a href="#how-it-works" onClick={closeMenu}>How It Works</a><a href="#get-started" onClick={closeMenu}>Get Started</a>
        </nav>
        <a className="header-login" href="#get-started">♙ <span>Login</span></a>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <h1>Big ideas. One campus.<br /><em>Endless possibilities.</em></h1>
            <p className="hero-description">CampusConnect brings together students, events and opportunities at RGUKT Ongole.</p>
            <div className="hero-actions"><a className="button button-primary" href="#events">Explore Events <span>→</span></a><a className="button button-outline" href="#about">Discover More</a></div>
          </div>
          <div className="hero-visual">
            <img className="hero-campus-image" src="/ssn.png" alt="University campus building" />
            <div className="hero-logo-card"><img src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" /><strong>RGUKT Ongole</strong><span>CAMPUS CONNECTIONS</span></div>
            <div className="hero-wave" />
          </div>
        </section>

        <section className="intro-section" id="about">
          <div className="intro-photo-wrap"><img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=85" alt="University campus" /></div>
          <div className="intro-copy"><div className="section-kicker">ABOUT US</div><h2>About CampusConnect</h2><p>A unified platform to discover events, join teams, and be part of the vibrant RGUKT community.</p><p>From cultural fests to technical workshops, CampusConnect helps you stay connected and make the most of campus life.</p><a className="button button-primary small-button" href="#how-it-works">Learn More →</a></div>
          <div className="intro-benefits"><div><span>♟</span>Connect<br />with Peers</div><div><span>▦</span>Explore<br />Events</div><div><span>☆</span>Showcase<br />Your Talent</div></div>
        </section>

        <section className="categories-section" id="events">
          <div className="center-heading"><span /> <h2>Explore Events</h2> <span /></div>
          <div className="category-grid">{eventTypes.map((event) => <a className={`category-card ${event.tone}`} href="#upcoming" key={event.title}><span className="category-icon">{event.icon}</span><span className="category-copy"><strong>{event.title}</strong><small>{event.description}</small></span><b className="round-arrow">→</b></a>)}</div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="center-heading"><span /><h2>How It Works</h2><span /></div>
          <div className="steps-grid">{steps.map((step, index) => <div className="step-card" key={step.title}><div className="step-icon">{step.icon}</div><h3>{index + 1}. {step.title}</h3><p>{step.description}</p></div>)}</div>
        </section>

        <section className="upcoming-section" id="upcoming">
          <div className="upcoming-intro"><div className="section-kicker">DON'T MISS OUT</div><h2>Upcoming Events</h2><p>Don’t miss out on what’s happening around campus!</p><a className="button button-primary small-button" href="#get-started">View All Events →</a></div>
          <div className="upcoming-grid">
            <article className="upcoming-card"><img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=85" alt="Technology event audience" /><div className="upcoming-meta"><small>▦ &nbsp; Date to be announced</small><strong>Tech Fest</strong><span className="tag technical">Technical</span></div></article>
            <article className="upcoming-card"><img src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=85" alt="Live cultural performance" /><div className="upcoming-meta"><small>▦ &nbsp; Date to be announced</small><strong>Cultural Night</strong><span className="tag cultural">Cultural</span></div></article>
            <article className="upcoming-card"><img src="https://images.unsplash.com/photo-1461896836934-acca5a6f1e0?auto=format&fit=crop&w=800&q=85" alt="Sports field" /><div className="upcoming-meta"><small>▦ &nbsp; Date to be announced</small><strong>Sports Meet</strong><span className="tag sports">Sports</span></div></article>
          </div>
        </section>

        <section className="community-banner"><div><h2>Be a Part of Our Campus Community</h2><p>Join, volunteer, and contribute to campus events.</p></div><a className="button button-light" href="#get-started">Get Started →</a></section>

        <section className="roles-section" id="get-started">
          <div className="center-heading"><span /><h2>Access Your Space</h2><span /></div>
          <div className="role-grid">
            <a className="role-card" href="/student-login"><span className="role-icon">◆</span><span><strong>Student</strong><small>Explore & participate in events</small></span><b>→</b></a>
            <a className="role-card" href="/event-manager-login"><span className="role-icon">♟</span><span><strong>Event Manager</strong><small>Organize and manage events</small></span><b>→</b></a>
            <a className="role-card" href="/admin-login"><span className="role-icon">✦</span><span><strong>Administration</strong><small>Oversee and manage the platform</small></span><b>→</b></a>
          </div>
          <p className="access-note">Secure sign-in and role-based access will be connected in the next development phase.</p>
        </section>
      </main>
      <footer className="site-footer"><a className="footer-brand" href="#home"><img src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" /><span><strong>RGUKT Ongole</strong><small>CampusConnect</small></span></a><p>© {new Date().getFullYear()} CampusConnect. All rights reserved.</p><div className="footer-social">◉　◎　▶</div></footer>
    </div>
  )
}

export default App

import { useEffect, useState } from 'react'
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

function ProtectedDashboard({ role }) {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let active = true

    const verifySession = async () => {
      const token = sessionStorage.getItem('campusconnect_access_token')
      if (!token) {
        window.location.replace(`/${role === 'event-manager' ? 'event-manager' : role}-login`)
        return
      }

      try {
        const response = await fetch('http://127.0.0.1:8000/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        const result = await response.json()

        if (!response.ok || !result.user) {
          throw new Error('Session expired')
        }

        if (result.user.role !== (role === 'event-manager' ? 'event_manager' : role)) {
          const correctPath = result.user.role === 'event_manager'
            ? '/event-manager-dashboard'
            : `/${result.user.role}-dashboard`
          window.location.replace(correctPath)
          return
        }

        sessionStorage.setItem('campusconnect_user', JSON.stringify(result.user))
        if (active) setStatus('verified')
      } catch {
        sessionStorage.removeItem('campusconnect_access_token')
        sessionStorage.removeItem('campusconnect_user')
        window.location.replace(`/${role === 'event-manager' ? 'event-manager' : role}-login`)
      }
    }

    verifySession()
    return () => { active = false }
  }, [role])

  if (status !== 'verified') {
    return <div className="portal-page"><main className="portal-main"><section className="portal-card"><p className="portal-subtitle">Verifying your CampusConnect session...</p></section></main></div>
  }

  return <RoleDashboard role={role} />
}

function PortalLogin({ role }) {
  const title = role === 'admin' ? 'Administration' : role === 'event-manager' ? 'Event Manager' : 'Student'
  const expectedRole = role === 'event-manager' ? 'event_manager' : role
  const description = role === 'student' ? 'Sign in to explore events and volunteer opportunities.' : role === 'event-manager' ? 'Sign in to manage your assigned campus events.' : 'Sign in to oversee CampusConnect.'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Login failed. Please try again.')
      }

      if (result.user?.role !== expectedRole) {
        throw new Error(`This account does not have access to the ${title} portal.`)
      }

      sessionStorage.setItem('campusconnect_access_token', result.access_token)
      sessionStorage.setItem('campusconnect_user', JSON.stringify(result.user))
      const dashboardPath = role === 'event-manager' ? '/event-manager-dashboard' : `/${role}-dashboard`
      window.location.assign(dashboardPath)
    } catch (loginError) {
      setError(loginError.message || 'Unable to connect to the CampusConnect server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="portal-page">
      <header className="portal-topbar">
        <a className="brand" href="/"><img className="brand-logo" src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" /><span className="brand-copy"><strong>RGUKT Ongole</strong><small>CampusConnect</small></span></a>
        <a className="portal-back" href="/">← Back to Home</a>
      </header>
      <main className="portal-main"><section className="portal-card">
        <div className="portal-emblem"><img src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" /></div>
        <div className="section-kicker">CAMPUSCONNECT PORTAL</div><h1>{title} Login</h1><p className="portal-subtitle">{description}</p>
        <form className="portal-form" onSubmit={handleLogin}>
          <label htmlFor="portal-email">Email address</label><input id="portal-email" type="email" placeholder="Enter your email address" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required />
          <label htmlFor="portal-password">Password</label><input id="portal-password" type="password" placeholder="Enter your password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required />
          <div className="portal-form-meta"><label className="remember-label"><input type="checkbox" /> Remember me</label><a href="mailto:campusconnect@rgukt.ac.in?subject=Password%20assistance">Forgot password?</a></div>
          {error && <p className="portal-login-error" role="alert">{error}</p>}
          <button className="button button-primary portal-submit" type="submit" disabled={loading}>{loading ? 'Signing in...' : `Login to ${title} →`}</button>
        </form>
      </section></main><footer className="portal-footer">© {new Date().getFullYear()} CampusConnect · RGUKT Ongole</footer>
    </div>
  )
}

const portalPages = {
  student: {
    'Explore Events': { description:'Find campus events and discover ways to participate.', cards:[['Tech Fest','Technical · Registration open','Explore event'],['Cultural Night','Cultural · Coming soon','View details'],['Inter-College Sports Meet','Sports · Volunteer applications open','Explore event']] },
    'Event Details': { description:'Review event information before applying.', cards:[['Tech Fest','A celebration of technology, innovation and creativity.','View event schedule'],['Event information','Venue: RGUKT Ongole · Date: To be announced','Check eligibility'],['Volunteer teams','Stage Management · Photography · Hospitality','See available teams']] },
    'Apply to Volunteer': { description:'Choose an event and the team you would like to join.', form:['Select event','Select preferred team','Why would you like to join?'] },
    'My Applications': { description:'Track the progress of your volunteer applications.', columns:['Event','Team','Applied on','Status'], rows:[['Tech Fest','Photography','29 Dec 2026','Under review'],['Cultural Night','Hospitality','27 Dec 2026','Approved']] },
    'My Team': { description:'View your assigned team and team announcements.', cards:[['Photography Team','Event: Tech Fest · Team Head: To be assigned','View members'],['Your role','Volunteer · Your team assignments will appear here.','Team details']] },
    'Tasks': { description:'Keep track of tasks assigned by your Team Head or Event Manager.', cards:[['Prepare event coverage checklist','Photography Team · Pending','Mark as complete'],['Attend volunteer briefing','Time and venue to be announced','View task']] },
    'Notifications': { description:'Important updates about your applications, events and tasks.', cards:[['Application received','Your Tech Fest application is under review.','Today'],['Welcome to the team','Your volunteer application was approved.','Yesterday'],['CampusConnect update','Check the event page for new announcements.','Earlier']] }
  },
  'event-manager': {
    'My Events': { description:'Events assigned to you by the administration.', cards:[['Tech Fest','Technical · Date to be announced · Active','Open event'],['Cultural Night','Cultural · Date to be announced · Planning','Open event']] },
    'Event Details': { description:'Review and update the details of your assigned event.', form:['Event name','Event description','Event date','Venue'] },
    'Volunteer Applications': { description:'Review student applications and make approval decisions.', columns:['Student','Event','Preferred team','Status'], rows:[['Aarav Kumar','Tech Fest','Photography','Pending'],['Ananya Reddy','Tech Fest','Stage Management','Pending'],['Rahul Patil','Cultural Night','Hospitality','Approved']] },
    'Teams': { description:'Create and organize teams for your event.', cards:[['Stage Management','8 volunteers · Team Head not assigned','Manage team'],['Photography','5 volunteers · Team Head assigned','Manage team'],['Hospitality','10 volunteers · Team Head assigned','Manage team']], form:['New team name','Select event','Team description'] },
    'Team Head Management': { description:'Promote an approved volunteer to Team Head. Team Heads are existing volunteers, not separate accounts.', columns:['Volunteer','Team','Current role','Action'], rows:[['Aarav Kumar','Photography','Volunteer','Make Team Head'],['Ananya Reddy','Stage Management','Volunteer','Make Team Head']] },
    'Notifications': { description:'Updates related to your assigned events and volunteer teams.', cards:[['New volunteer applications','3 applications need your review.','Today'],['Event assignment','You have been assigned to Tech Fest.','Yesterday']] }
  },
  admin: {
    'Events': { description:'View and oversee all campus events on CampusConnect.', columns:['Event','Category','Event Managers','Status'], rows:[['Tech Fest','Technical','2','Planning'],['Cultural Night','Cultural','1','Active'],['Sports Meet','Sports','2','Draft']] },
    'Create Event': { description:'Create a campus event and assign Event Managers.', form:['Event name','Event category','Event description','Start date','End date','Venue'] },
    'Event Managers': { description:'Manage Event Manager accounts and their assignments.', columns:['Name','College email','Assigned events','Status'], rows:[['Manager One','manager1@rgukt.ac.in','Tech Fest','Active'],['Manager Two','manager2@rgukt.ac.in','Cultural Night','Active']] },
    'Assign Managers': { description:'Assign one or more Event Managers to an event.', form:['Select event','Select Event Manager','Additional manager (optional)'] },
    'Users': { description:'View and manage student and staff accounts provisioned by the college.', columns:['Name','College email','Role','Account status'], rows:[['Student One','student1@rgukt.ac.in','Student','Active'],['Manager One','manager1@rgukt.ac.in','Event Manager','Active'],['Student Two','student2@rgukt.ac.in','Student','Active']] },
    'Platform Settings': { description:'Review the basic settings for your CampusConnect installation.', form:['College name','Official email domain','Support email','Platform announcement'] }
  }
}

function DashboardPage({ role, active }) {
  const page = portalPages[role][active]
  const [search, setSearch] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const rows = (page.rows || []).filter(row => row.join(' ').toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="dashboard-page-content">
      <div className="dashboard-section-heading"><div><h2>{active}</h2><p>{page.description}</p></div></div>
      {page.cards && <section className="dashboard-action-grid">{page.cards.map(([title, description, action]) => <article className="dashboard-action-card" key={title}><span className="dashboard-action-icon">✦</span><h3>{title}</h3><p>{description}</p><button type="button" onClick={() => setSubmitted(true)}>{action} →</button></article>)}</section>}
      {page.rows && <section className="dashboard-data-panel"><div className="dashboard-panel-top"><h3>{active} list</h3><input aria-label="Search records" placeholder="Search..." value={search} onChange={event => setSearch(event.target.value)} /></div><div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr>{page.columns.map(column => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row,index)=><tr key={index}>{row.map((cell,i)=><td key={i}>{i === row.length-1 ? <span className="dashboard-status">{cell}</span> : cell}</td>)}</tr>)}</tbody></table>{rows.length===0 && <p className="dashboard-empty">No matching records found.</p>}</div></section>}
      {page.form && <form className="dashboard-form-panel" onSubmit={event=>{event.preventDefault();setSubmitted(true)}}><h3>{active}</h3><div className="dashboard-form-grid">{page.form.map((field,index)=><label key={field}>{field}{field.toLowerCase().includes('description') || field.toLowerCase().includes('announcement') ? <textarea required={index===0} rows="3" placeholder={field}/> : <input required={index===0} type={field.toLowerCase().includes('date') ? 'date' : 'text'} placeholder={field}/>}</label>)}</div><button className="button button-primary" type="submit">Save changes</button>{submitted && <p className="dashboard-form-note">Demo only: your entry is not saved yet. Backend integration will enable this action.</p>}</form>}
      {submitted && !page.form && <p className="dashboard-form-note">This is a frontend demo. This action will be enabled after backend integration.</p>}
    </div>
  )
}

const dashboardContent = {
  student: {
    label: 'Student Portal', title: 'Welcome back, Student', subtitle: 'Your campus life, all in one place.',
    nav: ['Overview', 'Explore Events', 'Event Details', 'Apply to Volunteer', 'My Applications', 'My Team', 'Tasks', 'Notifications'],
    stats: [['Upcoming Events', '06'], ['My Applications', '02'], ['Tasks Pending', '03']],
    heading: 'Discover what’s happening', description: 'Explore campus events and find opportunities to participate.',
    cards: [['Explore Events', 'Find events and apply to volunteer teams.', 'Browse events'], ['My Applications', 'Track the status of your volunteer applications.', 'View applications'], ['Notifications', 'Stay updated with approvals, tasks and announcements.', 'Open notifications']]
  },
  'event-manager': {
    label: 'Event Manager Portal', title: 'Event Manager Dashboard', subtitle: 'Plan events and coordinate your teams.',
    nav: ['Overview', 'My Events', 'Event Details', 'Volunteer Applications', 'Teams', 'Team Head Management', 'Notifications'],
    stats: [['Assigned Events', '02'], ['Applications', '24'], ['Active Teams', '05']],
    heading: 'Manage your events', description: 'Everything you need to coordinate volunteers and deliver successful events.',
    cards: [['My Events', 'View and update the events assigned to you.', 'Manage events'], ['Volunteer Applications', 'Review student applications and manage approvals.', 'Review applications'], ['Teams & Team Heads', 'Create teams, assign volunteers and appoint Team Heads.', 'Manage teams']]
  },
  admin: {
    label: 'Administration Portal', title: 'Admin Dashboard', subtitle: 'Oversee events and manage CampusConnect.',
    nav: ['Overview', 'Events', 'Create Event', 'Event Managers', 'Assign Managers', 'Users', 'Platform Settings'],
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
          <DashboardPage key={role + active} role={role} active={active} />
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
  if (path === '/student-dashboard') return <ProtectedDashboard role="student" />
  if (path === '/event-manager-dashboard') return <ProtectedDashboard role="event-manager" />
  if (path === '/admin-dashboard') return <ProtectedDashboard role="admin" />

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

  const title = role === 'admin' ? 'Administration' : role === 'event-manager' ? 'Event Manager' : 'Student'
  const expectedRole = role === 'event-manager' ? 'event_manager' : role
  const description = role === 'student' ? 'Sign in to explore events and volunteer opportunities.' : role === 'event-manager' ? 'Sign in to manage your assigned campus events.' : 'Sign in to oversee CampusConnect.'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Login failed. Please try again.')
      }

      if (result.user?.role !== expectedRole) {
        throw new Error(`This account does not have access to the ${title} portal.`)
      }

      sessionStorage.setItem('campusconnect_access_token', result.access_token)
      sessionStorage.setItem('campusconnect_user', JSON.stringify(result.user))
      const dashboardPath = role === 'event-manager' ? '/event-manager-dashboard' : `/${role}-dashboard`
      window.location.assign(dashboardPath)
    } catch (loginError) {
      setError(loginError.message || 'Unable to connect to the CampusConnect server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="portal-page">
      <header className="portal-topbar">
        <a className="brand" href="/"><img className="brand-logo" src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" /><span className="brand-copy"><strong>RGUKT Ongole</strong><small>CampusConnect</small></span></a>
        <a className="portal-back" href="/">← Back to Home</a>
      </header>
      <main className="portal-main"><section className="portal-card">
        <div className="portal-emblem"><img src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" /></div>
        <div className="section-kicker">CAMPUSCONNECT PORTAL</div><h1>{title} Login</h1><p className="portal-subtitle">{description}</p>
        <form className="portal-form" onSubmit={handleLogin}>
          <label htmlFor="portal-email">Email address</label><input id="portal-email" type="email" placeholder="Enter your email address" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required />
          <label htmlFor="portal-password">Password</label><input id="portal-password" type="password" placeholder="Enter your password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required />
          <div className="portal-form-meta"><label className="remember-label"><input type="checkbox" /> Remember me</label><a href="mailto:campusconnect@rgukt.ac.in?subject=Password%20assistance">Forgot password?</a></div>
          {error && <p className="portal-login-error" role="alert">{error}</p>}
          <button className="button button-primary portal-submit" type="submit" disabled={loading}>{loading ? 'Signing in...' : `Login to ${title} →`}</button>
        </form>
      </section></main><footer className="portal-footer">© {new Date().getFullYear()} CampusConnect · RGUKT Ongole</footer>
    </div>
  )
}

const portalPages = {
  student: {
    'Explore Events': { description:'Find campus events and discover ways to participate.', cards:[['Tech Fest','Technical · Registration open','Explore event'],['Cultural Night','Cultural · Coming soon','View details'],['Inter-College Sports Meet','Sports · Volunteer applications open','Explore event']] },
    'Event Details': { description:'Review event information before applying.', cards:[['Tech Fest','A celebration of technology, innovation and creativity.','View event schedule'],['Event information','Venue: RGUKT Ongole · Date: To be announced','Check eligibility'],['Volunteer teams','Stage Management · Photography · Hospitality','See available teams']] },
    'Apply to Volunteer': { description:'Choose an event and the team you would like to join.', form:['Select event','Select preferred team','Why would you like to join?'] },
    'My Applications': { description:'Track the progress of your volunteer applications.', columns:['Event','Team','Applied on','Status'], rows:[['Tech Fest','Photography','29 Dec 2026','Under review'],['Cultural Night','Hospitality','27 Dec 2026','Approved']] },
    'My Team': { description:'View your assigned team and team announcements.', cards:[['Photography Team','Event: Tech Fest · Team Head: To be assigned','View members'],['Your role','Volunteer · Your team assignments will appear here.','Team details']] },
    'Tasks': { description:'Keep track of tasks assigned by your Team Head or Event Manager.', cards:[['Prepare event coverage checklist','Photography Team · Pending','Mark as complete'],['Attend volunteer briefing','Time and venue to be announced','View task']] },
    'Notifications': { description:'Important updates about your applications, events and tasks.', cards:[['Application received','Your Tech Fest application is under review.','Today'],['Welcome to the team','Your volunteer application was approved.','Yesterday'],['CampusConnect update','Check the event page for new announcements.','Earlier']] }
  },
  'event-manager': {
    'My Events': { description:'Events assigned to you by the administration.', cards:[['Tech Fest','Technical · Date to be announced · Active','Open event'],['Cultural Night','Cultural · Date to be announced · Planning','Open event']] },
    'Event Details': { description:'Review and update the details of your assigned event.', form:['Event name','Event description','Event date','Venue'] },
    'Volunteer Applications': { description:'Review student applications and make approval decisions.', columns:['Student','Event','Preferred team','Status'], rows:[['Aarav Kumar','Tech Fest','Photography','Pending'],['Ananya Reddy','Tech Fest','Stage Management','Pending'],['Rahul Patil','Cultural Night','Hospitality','Approved']] },
    'Teams': { description:'Create and organize teams for your event.', cards:[['Stage Management','8 volunteers · Team Head not assigned','Manage team'],['Photography','5 volunteers · Team Head assigned','Manage team'],['Hospitality','10 volunteers · Team Head assigned','Manage team']], form:['New team name','Select event','Team description'] },
    'Team Head Management': { description:'Promote an approved volunteer to Team Head. Team Heads are existing volunteers, not separate accounts.', columns:['Volunteer','Team','Current role','Action'], rows:[['Aarav Kumar','Photography','Volunteer','Make Team Head'],['Ananya Reddy','Stage Management','Volunteer','Make Team Head']] },
    'Notifications': { description:'Updates related to your assigned events and volunteer teams.', cards:[['New volunteer applications','3 applications need your review.','Today'],['Event assignment','You have been assigned to Tech Fest.','Yesterday']] }
  },
  admin: {
    'Events': { description:'View and oversee all campus events on CampusConnect.', columns:['Event','Category','Event Managers','Status'], rows:[['Tech Fest','Technical','2','Planning'],['Cultural Night','Cultural','1','Active'],['Sports Meet','Sports','2','Draft']] },
    'Create Event': { description:'Create a campus event and assign Event Managers.', form:['Event name','Event category','Event description','Start date','End date','Venue'] },
    'Event Managers': { description:'Manage Event Manager accounts and their assignments.', columns:['Name','College email','Assigned events','Status'], rows:[['Manager One','manager1@rgukt.ac.in','Tech Fest','Active'],['Manager Two','manager2@rgukt.ac.in','Cultural Night','Active']] },
    'Assign Managers': { description:'Assign one or more Event Managers to an event.', form:['Select event','Select Event Manager','Additional manager (optional)'] },
    'Users': { description:'View and manage student and staff accounts provisioned by the college.', columns:['Name','College email','Role','Account status'], rows:[['Student One','student1@rgukt.ac.in','Student','Active'],['Manager One','manager1@rgukt.ac.in','Event Manager','Active'],['Student Two','student2@rgukt.ac.in','Student','Active']] },
    'Platform Settings': { description:'Review the basic settings for your CampusConnect installation.', form:['College name','Official email domain','Support email','Platform announcement'] }
  }
}

function DashboardPage({ role, active }) {
  const page = portalPages[role][active]
  const [search, setSearch] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const rows = (page.rows || []).filter(row => row.join(' ').toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="dashboard-page-content">
      <div className="dashboard-section-heading"><div><h2>{active}</h2><p>{page.description}</p></div></div>
      {page.cards && <section className="dashboard-action-grid">{page.cards.map(([title, description, action]) => <article className="dashboard-action-card" key={title}><span className="dashboard-action-icon">✦</span><h3>{title}</h3><p>{description}</p><button type="button" onClick={() => setSubmitted(true)}>{action} →</button></article>)}</section>}
      {page.rows && <section className="dashboard-data-panel"><div className="dashboard-panel-top"><h3>{active} list</h3><input aria-label="Search records" placeholder="Search..." value={search} onChange={event => setSearch(event.target.value)} /></div><div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr>{page.columns.map(column => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row,index)=><tr key={index}>{row.map((cell,i)=><td key={i}>{i === row.length-1 ? <span className="dashboard-status">{cell}</span> : cell}</td>)}</tr>)}</tbody></table>{rows.length===0 && <p className="dashboard-empty">No matching records found.</p>}</div></section>}
      {page.form && <form className="dashboard-form-panel" onSubmit={event=>{event.preventDefault();setSubmitted(true)}}><h3>{active}</h3><div className="dashboard-form-grid">{page.form.map((field,index)=><label key={field}>{field}{field.toLowerCase().includes('description') || field.toLowerCase().includes('announcement') ? <textarea required={index===0} rows="3" placeholder={field}/> : <input required={index===0} type={field.toLowerCase().includes('date') ? 'date' : 'text'} placeholder={field}/>}</label>)}</div><button className="button button-primary" type="submit">Save changes</button>{submitted && <p className="dashboard-form-note">Demo only: your entry is not saved yet. Backend integration will enable this action.</p>}</form>}
      {submitted && !page.form && <p className="dashboard-form-note">This is a frontend demo. This action will be enabled after backend integration.</p>}
    </div>
  )
}

const dashboardContent = {
  student: {
    label: 'Student Portal', title: 'Welcome back, Student', subtitle: 'Your campus life, all in one place.',
    nav: ['Overview', 'Explore Events', 'Event Details', 'Apply to Volunteer', 'My Applications', 'My Team', 'Tasks', 'Notifications'],
    stats: [['Upcoming Events', '06'], ['My Applications', '02'], ['Tasks Pending', '03']],
    heading: 'Discover what’s happening', description: 'Explore campus events and find opportunities to participate.',
    cards: [['Explore Events', 'Find events and apply to volunteer teams.', 'Browse events'], ['My Applications', 'Track the status of your volunteer applications.', 'View applications'], ['Notifications', 'Stay updated with approvals, tasks and announcements.', 'Open notifications']]
  },
  'event-manager': {
    label: 'Event Manager Portal', title: 'Event Manager Dashboard', subtitle: 'Plan events and coordinate your teams.',
    nav: ['Overview', 'My Events', 'Event Details', 'Volunteer Applications', 'Teams', 'Team Head Management', 'Notifications'],
    stats: [['Assigned Events', '02'], ['Applications', '24'], ['Active Teams', '05']],
    heading: 'Manage your events', description: 'Everything you need to coordinate volunteers and deliver successful events.',
    cards: [['My Events', 'View and update the events assigned to you.', 'Manage events'], ['Volunteer Applications', 'Review student applications and manage approvals.', 'Review applications'], ['Teams & Team Heads', 'Create teams, assign volunteers and appoint Team Heads.', 'Manage teams']]
  },
  admin: {
    label: 'Administration Portal', title: 'Admin Dashboard', subtitle: 'Oversee events and manage CampusConnect.',
    nav: ['Overview', 'Events', 'Create Event', 'Event Managers', 'Assign Managers', 'Users', 'Platform Settings'],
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
          <DashboardPage key={role + active} role={role} active={active} />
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

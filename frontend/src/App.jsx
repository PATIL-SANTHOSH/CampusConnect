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


function PortalSelection() {
  const portals = [
    { title: 'Student', description: 'Explore & participate in events', icon: '◆', href: '/student-login' },
    { title: 'Event Manager', description: 'Organize and manage events', icon: '♟', href: '/event-manager-login' },
    { title: 'Administration', description: 'Oversee and manage the platform', icon: '✦', href: '/admin-login' },
  ]

  return (
    <div className="portal-selection-page">
      <header className="portal-selection-header">
        <a className="brand" href="/" aria-label="CampusConnect home">
          <img className="brand-logo" src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" />
          <span className="brand-copy"><strong>RGUKT Ongole</strong><small>CampusConnect</small></span>
        </a>
        <a className="portal-back" href="/">← Back to Home</a>
      </header>
      <main className="portal-selection-main">
        <img className="portal-selection-logo" src="/campusconnect-logo.png" alt="RGUKT Ongole logo" />
        <div className="center-heading"><span /><h1>Choose Your Portal</h1><span /></div>
        <p className="portal-selection-subtitle">Select your role to continue to CampusConnect.</p>
        <section className="portal-selection-grid" aria-label="Available portals">
          {portals.map(portal => (
            <a className="role-card portal-choice-card" href={portal.href} key={portal.title}>
              <span className="role-icon">{portal.icon}</span>
              <span><strong>{portal.title}</strong><small>{portal.description}</small></span>
              <b aria-hidden="true">→</b>
            </a>
          ))}
        </section>
        <p className="access-note">Sign in with your college-provisioned account to access your portal.</p>
      </main>
      <footer className="portal-selection-footer">© {new Date().getFullYear()} CampusConnect · RGUKT Ongole</footer>
    </div>
  )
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
    'Explore Events': { description:'Events published by your college will appear here.', cards:[] },
    'Event Details': { description:'Select an event to view its details.', cards:[] },
    'Apply to Volunteer': { description:'Choose an available event and team when applications open.', form:['Select event','Select preferred team','Why would you like to join?'] },
    'My Applications': { description:'Your volunteer applications will appear here.', columns:['Event','Team','Applied on','Status'], rows:[] },
    'My Team': { description:'Your assigned volunteer teams will appear here.', cards:[] },
    'Tasks': { description:'Tasks assigned to you will appear here.', cards:[] },
    'Notifications': { description:'Your CampusConnect notifications will appear here.', cards:[] }
  },
  'event-manager': {
    'My Events': { description:'Events assigned to you by the administration will appear here.', cards:[] },
    'Event Details': { description:'Select an assigned event to view or update its details.', form:['Event name','Event description','Event date','Venue'] },
    'Volunteer Applications': { description:'Student applications for your assigned events will appear here.', columns:['Student','Event','Preferred team','Status'], rows:[] },
    'Teams': { description:'Volunteer teams for your assigned events will appear here.', cards:[], form:['New team name','Select event','Team description'] },
    'Team Head Management': { description:'Approved volunteers eligible for Team Head promotion will appear here.', columns:['Volunteer','Team','Current role','Action'], rows:[] },
    'Notifications': { description:'Updates related to your assigned events and volunteer teams will appear here.', cards:[] }
  },
  admin: {
    'Events': { description:'Events created on CampusConnect will appear here.', columns:['Event','Category','Event Managers','Status'], rows:[] },
    'Create Event': { description:'Create a campus event and assign Event Managers.', form:['Event name','Event category','Event description','Start date','End date','Venue'] },
    'Event Managers': { description:'Event Manager accounts provisioned by the administration will appear here.', columns:['Name','College email','Assigned events','Status'], rows:[] },
    'Assign Managers': { description:'Assign one or more Event Managers to an event.', form:['Select event','Select Event Manager','Additional manager (optional)'] },
    'Users': { description:'Student and staff accounts provisioned by the college will appear here.', columns:['Name','College email','Role','Account status'], rows:[] },
    'Platform Settings': { description:'Manage the basic settings for your CampusConnect installation.', form:['College name','Official email domain','Support email','Platform announcement'] }
  }
}

function DashboardPage({ role, active }) {
  const page = portalPages[role][active]
  const [search, setSearch] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [eventForm, setEventForm] = useState({
    title: '', category: '', description: '', venue: '',
    start_date: '', end_date: '', application_deadline: ''
  })

  const loadAdminEvents = async () => {
    setLoading(true)
    setError('')
    try {
      const token = sessionStorage.getItem('campusconnect_access_token')
      const response = await fetch('http://127.0.0.1:8000/events/admin/list', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.detail || 'Unable to load events.')
      setEvents(result.events || [])
    } catch (loadError) {
      setError(loadError.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (role === 'admin' && active === 'Events') loadAdminEvents()
    if (role === 'student' && active === 'Explore Events') loadPublishedEvents()
  }, [role, active])

  const loadPublishedEvents = async () => {
    setLoading(true)
    setError('')
    try {
      const token = sessionStorage.getItem('campusconnect_access_token')
      const response = await fetch('http://127.0.0.1:8000/events/', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.detail || 'Unable to load published events.')
      setEvents(result.events || [])
    } catch (loadError) {
      setError(loadError.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  const publishEvent = async (eventId) => {
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      const token = sessionStorage.getItem('campusconnect_access_token')
      const response = await fetch(`http://127.0.0.1:8000/events/${eventId}/publish`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.detail || 'Unable to publish event.')
      setSuccess('Event published successfully.')
      await loadAdminEvents()
    } catch (publishError) {
      setError(publishError.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  const updateEventField = (field, value) => {
    setEventForm(current => ({ ...current, [field]: value }))
  }

  const handleCreateEvent = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      const token = sessionStorage.getItem('campusconnect_access_token')
      const payload = {
        title: eventForm.title.trim(),
        category: eventForm.category || null,
        description: eventForm.description || null,
        venue: eventForm.venue || null,
        start_date: eventForm.start_date ? new Date(eventForm.start_date).toISOString() : null,
        end_date: eventForm.end_date ? new Date(eventForm.end_date).toISOString() : null,
        application_deadline: eventForm.application_deadline ? new Date(eventForm.application_deadline).toISOString() : null,
      }
      const response = await fetch('http://127.0.0.1:8000/events/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.detail || 'Unable to create event.')
      setSuccess('Event saved as draft successfully.')
      setEventForm({ title: '', category: '', description: '', venue: '', start_date: '', end_date: '', application_deadline: '' })
    } catch (saveError) {
      setError(saveError.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  const rows = (page.rows || []).filter(row => row.join(' ').toLowerCase().includes(search.toLowerCase()))

  if (role === 'student' && active === 'Explore Events') {
    return (
      <div className="dashboard-page-content">
        <div className="dashboard-section-heading">
          <div><h2>Explore Events</h2><p>Discover college events published by the administration.</p></div>
          <button className="button button-primary" type="button" onClick={loadPublishedEvents} disabled={loading}>{loading ? 'Loading...' : 'Refresh'}</button>
        </div>
        {error && <p className="portal-login-error" role="alert">{error}</p>}
        {loading && events.length === 0 && <p className="dashboard-empty">Loading published events...</p>}
        {!loading && events.length === 0 && !error && <section className="dashboard-data-panel"><p className="dashboard-empty">There are no published events right now. Please check again later.</p></section>}
        {events.length > 0 && <section className="student-events-grid">
          {events.map(item => <article className="student-event-card" key={item.id}>
            <div className="student-event-card-top"><span className="student-event-category">{item.category || 'Campus Event'}</span><span className="student-event-live">Published</span></div>
            <h3>{item.title}</h3>
            <p className="student-event-description">{item.description || 'More details about this event will be announced soon.'}</p>
            <div className="student-event-details">
              <span><strong>Date</strong>{item.start_date ? new Date(item.start_date).toLocaleString() : 'To be announced'}</span>
              <span><strong>Venue</strong>{item.venue || 'To be announced'}</span>
              {item.application_deadline && <span><strong>Application deadline</strong>{new Date(item.application_deadline).toLocaleString()}</span>}
            </div>
          </article>)}
        </section>}
      </div>
    )
  }

  if (role === 'admin' && active === 'Create Event') {
    return (
      <div className="dashboard-page-content">
        <div className="dashboard-section-heading"><div><h2>Create Event</h2><p>Create a campus event. It will be saved as a draft until you publish it.</p></div></div>
        <form className="dashboard-form-panel" onSubmit={handleCreateEvent}>
          <h3>Event details</h3>
          <div className="dashboard-form-grid">
            <label>Event name *<input required maxLength="200" value={eventForm.title} onChange={e => updateEventField('title', e.target.value)} placeholder="Enter event name" /></label>
            <label>Event category<input value={eventForm.category} onChange={e => updateEventField('category', e.target.value)} placeholder="e.g. Cultural, Technical, Sports" /></label>
            <label className="dashboard-form-wide">Event description<textarea rows="4" value={eventForm.description} onChange={e => updateEventField('description', e.target.value)} placeholder="Describe the event" /></label>
            <label>Start date and time<input type="datetime-local" value={eventForm.start_date} onChange={e => updateEventField('start_date', e.target.value)} /></label>
            <label>End date and time<input type="datetime-local" value={eventForm.end_date} onChange={e => updateEventField('end_date', e.target.value)} min={eventForm.start_date || undefined} /></label>
            <label>Application deadline<input type="datetime-local" value={eventForm.application_deadline} onChange={e => updateEventField('application_deadline', e.target.value)} /></label>
            <label>Venue<input value={eventForm.venue} onChange={e => updateEventField('venue', e.target.value)} placeholder="Enter venue" /></label>
          </div>
          <button className="button button-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save as Draft'}</button>
          {error && <p className="portal-login-error" role="alert">{error}</p>}
          {success && <p className="dashboard-form-note">{success}</p>}
        </form>
      </div>
    )
  }

  if (role === 'admin' && active === 'Events') {
    return (
      <div className="dashboard-page-content">
        <div className="dashboard-section-heading"><div><h2>Events</h2><p>All events saved in the CampusConnect database.</p></div><button className="button button-primary" type="button" onClick={loadAdminEvents} disabled={loading}>{loading ? 'Loading...' : 'Refresh'}</button></div>
        {error && <p className="portal-login-error" role="alert">{error}</p>}
        {success && <p className="dashboard-form-note">{success}</p>}
        <section className="dashboard-data-panel">
          <div className="dashboard-panel-top"><h3>Events list ({events.length})</h3><input aria-label="Search events" placeholder="Search events..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Event</th><th>Category</th><th>Venue</th><th>Start date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{events.filter(item => [item.title, item.category, item.venue, item.status].join(' ').toLowerCase().includes(search.toLowerCase())).map(item => <tr key={item.id}><td>{item.title}</td><td>{item.category || '—'}</td><td>{item.venue || '—'}</td><td>{item.start_date ? new Date(item.start_date).toLocaleString() : '—'}</td><td><span className="dashboard-status">{item.status}</span></td><td>{item.status === 'draft' ? <button className="button button-primary" type="button" disabled={loading} onClick={() => publishEvent(item.id)}>Publish</button> : item.status === 'published' ? 'Live' : '—'}</td></tr>)}</tbody>
          </table>{!loading && events.length === 0 && <p className="dashboard-empty">No events have been created yet.</p>}{!loading && events.length > 0 && events.filter(item => [item.title, item.category, item.venue, item.status].join(' ').toLowerCase().includes(search.toLowerCase())).length === 0 && <p className="dashboard-empty">No matching events found.</p>}</div>
        </section>
      </div>
    )
  }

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
    stats: [['Upcoming Events', '0'], ['My Applications', '0'], ['Tasks Pending', '0']],
    heading: 'Discover what’s happening', description: 'Explore campus events and find opportunities to participate.',
    cards: [['Explore Events', 'Find events and apply to volunteer teams.', 'Browse events'], ['My Applications', 'Track the status of your volunteer applications.', 'View applications'], ['Notifications', 'Stay updated with approvals, tasks and announcements.', 'Open notifications']]
  },
  'event-manager': {
    label: 'Event Manager Portal', title: 'Event Manager Dashboard', subtitle: 'Plan events and coordinate your teams.',
    nav: ['Overview', 'My Events', 'Event Details', 'Volunteer Applications', 'Teams', 'Team Head Management', 'Notifications'],
    stats: [['Assigned Events', '0'], ['Applications', '0'], ['Active Teams', '0']],
    heading: 'Manage your events', description: 'Everything you need to coordinate volunteers and deliver successful events.',
    cards: [['My Events', 'View and update the events assigned to you.', 'Manage events'], ['Volunteer Applications', 'Review student applications and manage approvals.', 'Review applications'], ['Teams & Team Heads', 'Create teams, assign volunteers and appoint Team Heads.', 'Manage teams']]
  },
  admin: {
    label: 'Administration Portal', title: 'Admin Dashboard', subtitle: 'Oversee events and manage CampusConnect.',
    nav: ['Overview', 'Events', 'Create Event', 'Event Managers', 'Assign Managers', 'Users', 'Platform Settings'],
    stats: [['Total Events', '0'], ['Event Managers', '0'], ['Registered Students', '0']],
    heading: 'Platform overview', description: 'Manage campus events, assign Event Managers and monitor platform activity.',
    cards: [['Create an Event', 'Set up a new campus event and assign its managers.', 'Create event'], ['Event Managers', 'Create accounts and assign managers to events.', 'Manage managers'], ['User Management', 'Oversee student and staff accounts.', 'Manage users']]
  }
}

function RoleDashboard({ role }) {
  const data = dashboardContent[role]
  const [active, setActive] = useState('Overview')

  const handleLogout = () => {
    sessionStorage.removeItem('campusconnect_access_token')
    sessionStorage.removeItem('campusconnect_user')
    const loginPath = role === 'event-manager' ? '/event-manager-login' : `/${role}-login`
    window.location.replace(loginPath)
  }

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <a className="dashboard-brand" href="/"><img src="/campusconnect-logo.png" alt="RGUKT Ongole" /><span><strong>CampusConnect</strong><small>RGUKT Ongole</small></span></a>
        <div className="dashboard-role-label">{data.label}</div>
        <nav className="dashboard-nav">{data.nav.map((item, index) => <button key={item} className={active === item ? 'active' : ''} onClick={() => setActive(item)}><span>{['⌂','▦','♧','♙','⚙'][index]}</span>{item}</button>)}</nav>
        <button className="dashboard-logout" type="button" onClick={handleLogout}>↪ Logout</button>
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
  const [homepageEvents, setHomepageEvents] = useState([])
  const [homepageEventsLoading, setHomepageEventsLoading] = useState(true)
  const [homepageEventsError, setHomepageEventsError] = useState('')

  useEffect(() => {
    if (window.location.pathname !== '/' && window.location.pathname !== '') return
    let active = true
    const loadHomepageEvents = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/events/public')
        const result = await response.json()
        if (!response.ok) throw new Error(result.detail || 'Unable to load upcoming events.')
        if (active) setHomepageEvents(result.events || [])
      } catch (loadError) {
        if (active) setHomepageEventsError(loadError.message || 'Unable to load upcoming events.')
      } finally {
        if (active) setHomepageEventsLoading(false)
      }
    }
    loadHomepageEvents()
    return () => { active = false }
  }, [])
  const closeMenu = () => setMenuOpen(false)
  const path = window.location.pathname.replace(/\/$/, '')
  if (path === '/access-portal') return <PortalSelection />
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
          <a href="#about" onClick={closeMenu}>About</a><a href="#events" onClick={closeMenu}>Explore Events</a><a href="#how-it-works" onClick={closeMenu}>How It Works</a><a href="/access-portal" onClick={closeMenu}>Get Started</a>
        </nav>
        <a className="header-login" href="/access-portal">♙ <span>Login</span></a>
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
          <div className="upcoming-intro"><div className="section-kicker">CAMPUSCONNECT</div><h2>Upcoming Events</h2><p>Discover the latest events happening at RGUKT Ongole.</p></div>
          <div className="upcoming-content">
            {homepageEventsLoading && <p className="upcoming-message">Loading published events...</p>}
            {!homepageEventsLoading && homepageEventsError && <p className="upcoming-message upcoming-error">{homepageEventsError}</p>}
            {!homepageEventsLoading && !homepageEventsError && homepageEvents.length === 0 && <p className="upcoming-message">No events have been published yet. Please check again soon.</p>}
            {!homepageEventsLoading && !homepageEventsError && homepageEvents.length > 0 && (
              <div className="upcoming-grid">
                {homepageEvents.map(item => (
                  <article className="upcoming-card upcoming-live-card" key={item.id}>
                    <div className="upcoming-meta">
                      <small>{item.category || 'Campus Event'} · {item.start_date ? new Date(item.start_date).toLocaleDateString() : 'Date to be announced'}</small>
                      <strong>{item.title}</strong>
                      <p>{item.description || 'More details about this event will be announced soon.'}</p>
                      <span className="upcoming-venue">{item.venue || 'Venue to be announced'}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>


      </main>
      <footer className="site-footer"><a className="footer-brand" href="#home"><img src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" /><span><strong>RGUKT Ongole</strong><small>CampusConnect</small></span></a><p>© {new Date().getFullYear()} CampusConnect. All rights reserved.</p><div className="footer-social">◉　◎　▶</div></footer>
    </div>
  )
}

export default App

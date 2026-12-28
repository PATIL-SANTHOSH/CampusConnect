import { useState } from 'react'
import './App.css'

const eventTypes = [
  { number: '01', title: 'Cultural', description: 'Music, dance, theatre and the moments that bring our campus together.', icon: '✦' },
  { number: '02', title: 'Technical', description: 'Build, compete and explore ideas through tech fests and challenges.', icon: '⌘' },
  { number: '03', title: 'Sports', description: 'Show your team spirit, take the field and celebrate every achievement.', icon: '◈' },
]

const steps = [
  { number: '01', title: 'Explore events', description: 'Find upcoming campus events, discover what interests you and see the teams behind them.' },
  { number: '02', title: 'Join a team', description: 'Apply to volunteer for a team where your skills and enthusiasm can make a difference.' },
  { number: '03', title: 'Make it happen', description: 'Stay connected with updates, tasks and announcements as the campus comes alive.' },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="CampusConnect home">
          <img className="brand-logo" src="/campusconnect-logo.png" alt="Rajiv Gandhi University of Knowledge Technologies, Ongole emblem" />
          <span className="brand-copy"><strong>CampusConnect</strong><small>RGUKT · ONGOLE</small></span>
        </a>

        <button className="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span />
        </button>

        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#events" onClick={closeMenu}>Explore events</a>
          <a href="#how-it-works" onClick={closeMenu}>How it works</a>
          <a className="nav-cta" href="#get-started" onClick={closeMenu}>Get started <span>↗</span></a>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> THE CAMPUS, CONNECTED</div>
            <h1>Big ideas.<br /><em>One campus.</em><br />Endless possibilities.</h1>
            <p className="hero-description">Your place to discover campus events, find your people and turn every college moment into something memorable.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#get-started">Explore CampusConnect <span>↗</span></a>
              <a className="text-link" href="#about">Discover more <span>↓</span></a>
            </div>
            <div className="hero-note"><span className="note-line" /> Made for the RGUKT Ongole community</div>
          </div>

          <div className="hero-art" aria-label="Illustration representing a connected campus community">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-sun" />
            <div className="art-card art-card-top"><span className="mini-icon">✦</span><span><b>Ideas in motion</b><small>Make something happen</small></span></div>
            <div className="art-center">
              <img className="hero-brand-logo" src="/campusconnect-logo.png" alt="RGUKT Ongole emblem" />
              <div className="art-center-label">CAMPUS<br />CONNECTIONS</div>
            </div>
            <div className="art-card art-card-bottom"><span className="people-icon">♧</span><span><b>Better together</b><small>Find your community</small></span></div>
            <span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✧</span>
            <span className="art-caption">DISCOVER · PARTICIPATE · CREATE</span>
          </div>
          <div className="hero-index"><span>01</span><i /> A NEW WAY TO EXPERIENCE CAMPUS</div>
        </section>

        <section className="intro-section" id="about">
          <div className="section-kicker">A CAMPUS THAT COMES ALIVE</div>
          <div className="intro-grid">
            <h2>More than events.<br /><em>It's your campus story.</em></h2>
            <div className="intro-copy">
              <p>CampusConnect brings the college community closer. From the first event announcement to the final celebration, discover opportunities to participate, collaborate and create memories together.</p>
              <a className="underlined-link" href="#how-it-works">See how it works <span>↗</span></a>
            </div>
          </div>
        </section>

        <section className="events-section section-pad" id="events">
          <div className="section-heading">
            <div><div className="section-kicker">FIND YOUR NEXT EXPERIENCE</div><h2>There's a place<br />for <em>every passion.</em></h2></div>
            <p>Whatever sparks your curiosity, there's something happening on campus for you.</p>
          </div>
          <div className="event-grid">
            {eventTypes.map((event) => (
              <article className="event-card" key={event.number}>
                <div className="event-card-top"><span>{event.number} / CATEGORY</span><span className="event-icon">{event.icon}</span></div>
                <h3>{event.title}</h3>
                <p>{event.description}</p>
                <a href="#get-started" aria-label={`Explore ${event.title} events`}>Explore category <span>↗</span></a>
              </article>
            ))}
          </div>
          <p className="events-footnote"><span>✳</span> More events and experiences are waiting to be discovered.</p>
        </section>

        <section className="how-section section-pad" id="how-it-works">
          <div className="how-heading">
            <div className="section-kicker">YOUR JOURNEY STARTS HERE</div>
            <h2>From curious to<br /><em>core team.</em></h2>
            <p>Getting involved is simple. Find an event, meet your team and be part of the experience.</p>
          </div>
          <div className="steps-list">
            {steps.map((step) => (
              <article className="step-row" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                <span className="step-arrow">↗</span>
              </article>
            ))}
          </div>
        </section>

        <section className="community-section">
          <div className="community-pattern" aria-hidden="true">✳　✦　✳</div>
          <div className="section-kicker">YOUR CAMPUS. YOUR COMMUNITY.</div>
          <h2>Don't just attend.<br /><em>Be part of it.</em></h2>
          <p>Bring your ideas, energy and talent. There's a role for you in making campus life unforgettable.</p>
          <a className="button button-light" href="#get-started">Find your place <span>↗</span></a>
        </section>

        <section className="roles-section section-pad" id="get-started">
          <div className="section-heading roles-heading">
            <div><div className="section-kicker">WELCOME TO CAMPUSCONNECT</div><h2>Choose your<br /><em>way in.</em></h2></div>
            <p>Whether you're here to participate, organize or oversee, start with the space that fits your role.</p>
          </div>
          <div className="role-grid">
            <a className="role-card" href="mailto:campusconnect@rguktong.ac.in?subject=Student%20access%20to%20CampusConnect">
              <span className="role-label">01 / STUDENT</span><span className="role-symbol">↗</span>
              <h3>I'm a student</h3><p>Explore events, apply to volunteer teams and stay in the loop.</p><span className="role-action">Student access <b>↗</b></span>
            </a>
            <a className="role-card role-card-featured" href="mailto:campusconnect@rguktong.ac.in?subject=Event%20Manager%20access%20to%20CampusConnect">
              <span className="role-label">02 / EVENT MANAGER</span><span className="role-symbol">✳</span>
              <h3>I manage an event</h3><p>Build your teams, coordinate volunteers and keep everything moving.</p><span className="role-action">Event manager access <b>↗</b></span>
            </a>
            <a className="role-card" href="mailto:campusconnect@rguktong.ac.in?subject=Administration%20access%20to%20CampusConnect">
              <span className="role-label">03 / ADMINISTRATION</span><span className="role-symbol">⌂</span>
              <h3>I'm an admin</h3><p>Oversee event proposals, approvals and the bigger picture.</p><span className="role-action">Administration access <b>↗</b></span>
            </a>
          </div>
          <p className="access-note">Access links are placeholders for now. Secure sign-in and role-based dashboards will be connected in a later development phase.</p>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home"><img className="brand-logo" src="/campusconnect-logo.png" alt="Rajiv Gandhi University of Knowledge Technologies, Ongole emblem" /><span className="brand-copy"><strong>CampusConnect</strong><small>RGUKT · ONGOLE</small></span></a>
        <p>Connecting people. Creating campus memories.</p>
        <span className="footer-copy">© {new Date().getFullYear()} CampusConnect · RGUKT Ongole</span>
      </footer>
    </div>
  )
}

export default App

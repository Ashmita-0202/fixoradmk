import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Braces,
  Check,
  Code2,
  Database,
  ExternalLink,
  Layers3,
  Menu,
  X,
} from "lucide-react";
import "./portfolio.css";

const navigation = [
  ["About", "#about"],
  ["Skills", "#skills"],
  ["Projects", "#projects"],
  ["Education", "#education"],
  ["Contact", "#contact"],
] as const;

const skillGroups = [
  {
    label: "01 / Interface",
    title: "Frontend",
    icon: Code2,
    skills: ["HTML", "CSS", "JavaScript", "React.js", "React Router", "Axios"],
  },
  {
    label: "02 / Application",
    title: "Backend",
    icon: Braces,
    skills: [
      "C#",
      "ASP.NET Core Web API",
      ".NET 8",
      "Entity Framework Core",
      "REST APIs",
      "JWT authentication",
      "CQRS",
      "MediatR",
    ],
  },
  {
    label: "03 / Data",
    title: "Databases",
    icon: Database,
    skills: ["Microsoft SQL Server", "SQL Server Management Studio"],
  },
  {
    label: "04 / Practice",
    title: "Architecture & learning",
    icon: Layers3,
    skills: [
      "Clean Architecture",
      "Practical software engineering",
      "Artificial intelligence",
      "Machine learning",
    ],
  },
] as const;

export function PortfolioPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Portfolio — Backend & Full-stack Developer";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <main className="portfolio-page">
      <a className="portfolio-skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="portfolio-header">
        <a className="portfolio-wordmark" href="#home" aria-label="Portfolio home">
          <span className="portfolio-mark">Y</span>
          <span>Your Name</span>
        </a>
        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="portfolio-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav
          aria-label="Main navigation"
          className={`portfolio-nav${menuOpen ? " is-open" : ""}`}
        >
          {navigation.map(([label, href]) => (
            <a href={href} key={label} onClick={() => setMenuOpen(false)}>
              {label}
            </a>
          ))}
          <a
            className="portfolio-nav-cta"
            href="#projects"
            onClick={() => setMenuOpen(false)}
          >
            Explore my work <ArrowUpRight size={15} />
          </a>
        </nav>
      </header>

      <div id="main-content">
        <section className="portfolio-hero portfolio-shell" id="home">
          <div className="portfolio-hero-copy">
            <div className="portfolio-eyebrow">
              <span className="portfolio-status-dot" />
              MCA student · aspiring software developer
            </div>
            <h1>
              Building useful
              <br />
              things, <span>one layer</span>
              <br />
              at a time.
            </h1>
            <p className="portfolio-hero-intro">
              I’m a developer in progress, interested in backend and full-stack
              development. I enjoy learning how thoughtful software comes
              together—from a clear interface to a reliable API.
            </p>
            <div className="portfolio-hero-actions">
              <a className="portfolio-button portfolio-button-dark" href="#projects">
                Explore my work <ArrowDownRight size={17} />
              </a>
              <a className="portfolio-text-link" href="#contact">
                Get in touch <ArrowRight size={16} />
              </a>
            </div>
            <div className="portfolio-social-note">
              <span>FIND ME</span>
              <span>GitHub & LinkedIn links coming soon</span>
            </div>
          </div>
          <div aria-label="Decorative code illustration" className="portfolio-hero-art">
            <div className="portfolio-art-top">
              <span>BUILDING WITH INTENTION</span>
              <span className="portfolio-art-live">● IN PROGRESS</span>
            </div>
            <div className="portfolio-orbit portfolio-orbit-one" />
            <div className="portfolio-orbit portfolio-orbit-two" />
            <div className="portfolio-art-core">
              <span>&lt;</span>
              <span>/</span>
              <span>&gt;</span>
            </div>
            <div className="portfolio-code-card">
              <div className="portfolio-code-heading">
                <span className="portfolio-code-dots"><i /><i /><i /></span>
                <span>developer.cs</span>
                <span>•••</span>
              </div>
              <pre>
                <code>
                  <span className="code-purple">public class</span>{" "}
                  <span className="code-yellow">Developer</span>
                  {"\n"}
                  {"{"}
                  {"\n"}  <span className="code-purple">public string</span>{" "}
                  Focus =&gt; <span className="code-green">"Backend"</span>;
                  {"\n"}  <span className="code-purple">public string</span>{" "}
                  Mindset =&gt; <span className="code-green">"Keep learning"</span>;
                  {"\n"}
                  {"}"}
                </code>
              </pre>
            </div>
            <div className="portfolio-art-caption">
              <span>Curiosity in</span>
              <strong>constant development</strong>
            </div>
            <span className="portfolio-art-index">01 — 04</span>
          </div>
          <a className="portfolio-scroll-cue" href="#about">
            SCROLL TO EXPLORE <ArrowDown size={14} />
          </a>
        </section>

        <section className="portfolio-about portfolio-section" id="about">
          <div className="portfolio-shell portfolio-about-grid">
            <div className="portfolio-section-label">
              <span>01</span> A LITTLE ABOUT ME
            </div>
            <div className="portfolio-about-content">
              <h2>
                Learning the craft.
                <br />
                <span>Building with purpose.</span>
              </h2>
              <div className="portfolio-about-columns">
                <p>
                  I’m currently pursuing a Master of Computer Applications at
                  Gomendra Multiple College. Before that, I completed a Bachelor
                  of Information Management at Shreeyantra College in
                  Damak-Jhapa.
                </p>
                <p>
                  I’m especially drawn to backend development and the way APIs,
                  data, and application architecture fit together. Through
                  projects like Fixora, I’m turning what I learn into practical
                  software—one considered step at a time.
                </p>
              </div>
              <div className="portfolio-principles">
                <span><Check size={15} /> Curious by default</span>
                <span><Check size={15} /> Learning through building</span>
                <span><Check size={15} /> Focused on useful software</span>
              </div>
            </div>
          </div>
        </section>

        <section className="portfolio-skills portfolio-section" id="skills">
          <div className="portfolio-shell">
            <div className="portfolio-section-heading">
              <div className="portfolio-section-label">
                <span>02</span> TOOLS I’M LEARNING & USING
              </div>
              <h2>A growing toolkit.</h2>
              <p>
                Technologies I’ve worked with or am currently learning—no
                arbitrary scores, just an honest snapshot.
              </p>
            </div>
            <div className="portfolio-skills-grid">
              {skillGroups.map(({ label, title, icon: Icon, skills }) => (
                <article className="portfolio-skill-card" key={title}>
                  <div className="portfolio-skill-card-top">
                    <span>{label}</span>
                    <Icon aria-hidden="true" size={19} strokeWidth={1.6} />
                  </div>
                  <h3>{title}</h3>
                  <ul>
                    {skills.map((skill) => <li key={skill}>{skill}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="portfolio-projects portfolio-section" id="projects">
          <div className="portfolio-shell">
            <div className="portfolio-project-heading">
              <div>
                <div className="portfolio-section-label">
                  <span>03</span> SELECTED WORK
                </div>
                <h2>Learning by making.</h2>
              </div>
              <p>
                One featured project, plus room for the next things I build.
              </p>
            </div>
            <article className="portfolio-featured-project">
              <div className="portfolio-project-visual">
                <div className="portfolio-project-window">
                  <div className="portfolio-project-window-bar">
                    <span className="portfolio-code-dots"><i /><i /><i /></span>
                    <span>fixora / service-flow</span>
                  </div>
                  <div className="portfolio-flow">
                    <div><span>01</span><strong>Customer</strong><small>Request a repair</small></div>
                    <ArrowRight aria-hidden="true" size={17} />
                    <div><span>02</span><strong>Fixora</strong><small>Coordinate service</small></div>
                    <ArrowRight aria-hidden="true" size={17} />
                    <div><span>03</span><strong>Technician</strong><small>Resolve the issue</small></div>
                  </div>
                  <div className="portfolio-project-stack">
                    <span>C#</span><span>.NET 8</span><span>REST API</span><span>SQL Server</span>
                  </div>
                </div>
                <span className="portfolio-visual-caption">CONCEPT / SERVICE FLOW</span>
              </div>
              <div className="portfolio-project-info">
                <div className="portfolio-project-meta">
                  <span>FEATURED PROJECT</span>
                  <span className="portfolio-project-status">IN PROGRESS</span>
                </div>
                <h3>Fixora</h3>
                <p className="portfolio-project-lead">
                  An online home appliance repair service platform.
                </p>
                <p>
                  A project exploring how to connect customers with technicians
                  and make repair-service booking and request management
                  simpler.
                </p>
                <div className="portfolio-project-details">
                  <div>
                    <span>THE CHALLENGE</span>
                    <p>Make it easier to request a repair and keep track of the service journey.</p>
                  </div>
                  <div>
                    <span>PROPOSED CAPABILITIES</span>
                    <p>
                      Customer and technician accounts, service categories,
                      appointment booking, status tracking, and role-based
                      access are planned capabilities—not claims of completed
                      functionality.
                    </p>
                  </div>
                  <div>
                    <span>MY FOCUS</span>
                    <p>Exploring the application flow and the backend/full-stack technologies listed here.</p>
                  </div>
                </div>
                <div className="portfolio-project-footer">
                  <div><span>STACK</span><strong>C# · ASP.NET Core · EF Core · SQL Server</strong></div>
                  <span className="portfolio-link-placeholder">Repository & demo links coming soon</span>
                </div>
              </div>
            </article>
            <div className="portfolio-next-projects">
              <div className="portfolio-section-label">
                <span>04</span> WHAT’S NEXT
              </div>
              <div className="portfolio-next-copy">
                <p>New projects will show up here as I build and learn.</p>
                <span>Reserved for future work — no placeholder projects presented as completed.</span>
              </div>
              <span className="portfolio-next-mark">+</span>
            </div>
          </div>
        </section>

        <section className="portfolio-education portfolio-section" id="education">
          <div className="portfolio-shell portfolio-education-grid">
            <div className="portfolio-section-label">
              <span>05</span> EDUCATION
            </div>
            <div>
              <h2>Learning is part of the work.</h2>
              <div className="portfolio-education-list">
                <article>
                  <span className="portfolio-education-index">01</span>
                  <div>
                    <h3>Master of Computer Applications</h3>
                    <p>Gomendra Multiple College</p>
                    <span>Currently studying</span>
                  </div>
                  <span className="portfolio-education-tag">IN PROGRESS</span>
                </article>
                <article>
                  <span className="portfolio-education-index">02</span>
                  <div>
                    <h3>Bachelor of Information Management</h3>
                    <p>Shreeyantra College · Damak-Jhapa</p>
                    <span>Completed</span>
                  </div>
                  <span className="portfolio-education-tag">COMPLETED</span>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="portfolio-contact portfolio-section" id="contact">
          <div className="portfolio-shell portfolio-contact-inner">
            <div className="portfolio-section-label">
              <span>06</span> SAY HELLO
            </div>
            <div className="portfolio-contact-copy">
              <p className="portfolio-contact-overline">HAVE A PROJECT OR AN OPPORTUNITY?</p>
              <h2>Let’s start a conversation.</h2>
              <p>
                I’m open to connecting about software, learning, and
                opportunities. My email and social links will be added here
                soon.
              </p>
              <span className="portfolio-contact-note">
                Contact details are intentionally left as placeholders until supplied.
              </span>
            </div>
            <span aria-hidden="true" className="portfolio-contact-arrow">
              <ExternalLink size={28} strokeWidth={1.3} />
            </span>
          </div>
        </section>
      </div>

      <footer className="portfolio-footer">
        <div className="portfolio-shell portfolio-footer-inner">
          <a className="portfolio-wordmark" href="#home">
            <span className="portfolio-mark">Y</span>
            <span>Your Name</span>
          </a>
          <span>Designed to grow as I do.</span>
          <a href="#home">BACK TO TOP <ArrowUpRight size={14} /></a>
        </div>
      </footer>
    </main>
  );
}

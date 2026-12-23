import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import ArrowDownRight from 'lucide-react/dist/esm/icons/arrow-down-right.js';
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right.js';
import Check from 'lucide-react/dist/esm/icons/check.js';
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down.js';
import Clock3 from 'lucide-react/dist/esm/icons/clock-3.js';
import HardHat from 'lucide-react/dist/esm/icons/hard-hat.js';
import Crosshair from 'lucide-react/dist/esm/icons/crosshair.js';
import Menu from 'lucide-react/dist/esm/icons/menu.js';
import Moon from 'lucide-react/dist/esm/icons/moon.js';
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check.js';
import Siren from 'lucide-react/dist/esm/icons/siren.js';
import X from 'lucide-react/dist/esm/icons/x.js';
const queryClient = new QueryClient();
const navItems = [
    ['Services', '#services'],
    ['Our standard', '#standard'],
    ['Approach', '#approach'],
    ['Contact', '#contact'],
];
const businessName = 'K9 Protective Services';
const businessEmail = 'info@k9protectiveservices.com.au';
const businessPhone = { display: '0494 939 341', href: 'tel:+61494939341' };
const businessLocation = 'Gold Coast, Queensland';
const abn = '16 056 854 164';
const nswLicence = 'M/L 000110619';
const patrolService = 'K9 night patrols';
const responseTime = '2 hours';
const emergencyResponseTime = '2 hours';
const serviceItems = [
    {
        number: '01',
        title: 'Premises security',
        copy: 'A visible, measured deterrent for commercial premises, industrial sites, construction projects and high-value property.',
        icon: ShieldCheck,
    },
    {
        number: '02',
        title: 'Event security',
        copy: 'A discreet layer of confidence for launches, private gatherings, venues and public-facing events.',
        icon: Crosshair,
    },
    {
        number: '03',
        title: 'Mobile patrols',
        copy: 'Scheduled or responsive patrols that keep your site observed, documented and less predictable to intruders.',
        icon: Clock3,
    },
    {
        number: '04',
        title: 'Personal protection',
        copy: 'Close protection that respects your routine, your privacy and the people around you.',
        icon: Siren,
    },
    {
        number: '05',
        title: 'Construction site protection',
        copy: 'A visible K9 presence, perimeter patrols and access monitoring to help protect tools, machinery and materials from theft and vandalism, including after hours.',
        icon: HardHat,
    },
];
const faqs = [
    ['Are your teams licensed and insured?', 'We list our NSW Master Licence below. Ask us about licensing and insurance for your brief and what documentation is available with your proposal.'],
    ['Will the dog be suitable around members of the public?', 'Our working dogs are trained for control and neutrality. We plan their deployment around your public, staff, visitors and operating rhythm.'],
    ['Can you cover a single event or short notice?', 'Often, yes. Availability depends on the brief, location and lead time. We will be clear about what is practical from the first conversation.'],
    ['Do you operate outside normal business hours?', `Ask us about scheduled patrols and overnight cover. Our on-site response time for urgent security call-outs is ${emergencyResponseTime}.`],
    ['Can I try a patrol before committing?', 'Yes. Start with a free site walk-through and a trial night to see how the patrol works.'],
    ['How soon will you respond to my enquiry?', `We respond to enquiries within ${responseTime}.`],
];
function Brand({ footer = false }) {
    return (
      <a href="/#top" className="site-brand" data-testid={footer ? 'link-footer-brand' : 'link-brand'}>
        <span className="brand-mark"><ShieldCheck size={21} strokeWidth={1.7} aria-hidden="true" /></span>
        {businessName}
      </a>
    );
}
function Home() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [formState, setFormState] = useState({ name: '', email: '', service: '', message: '' });
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [openFaq, setOpenFaq] = useState(0);
    const updateForm = (key, value) => setFormState((current) => ({ ...current, [key]: value }));
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setSubmitError('');
        if (!event.currentTarget.reportValidity()) return;

        const formId = import.meta.env.VITE_FORMSPREE_FORM_ID?.trim();
        if (!formId || !/^[a-z0-9]+$/i.test(formId)) {
            setSubmitError('The enquiry form is temporarily unavailable.');
            return;
        }

        const body = new FormData();
        for (const [field, maxLength] of Object.entries({ name: 200, email: 254, service: 100, message: 5000 })) {
            const value = formState[field].trim();
            if (!value || value.length > maxLength) {
                setSubmitError('Please provide a valid ' + field + '.');
                return;
            }
            body.set(field, value);
        }

        setSubmitting(true);
        try {
            const response = await fetch('https://formspree.io/f/' + formId, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                credentials: 'omit',
                redirect: 'error',
                signal: AbortSignal.timeout(12000),
                body,
            });
            if (response.status === 429) {
                setSubmitError('Too many enquiries. Please wait a minute and try again.');
                return;
            }
            if (!response.ok) throw new Error('Formspree rejected the enquiry.');
            setSubmitted(true);
        } catch {
            setSubmitError('Unable to confirm your enquiry was sent. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };
    return (
      <div className="site">
        <header className="site-header">
          <div className="site-container header-layout">
            <Brand />
            <nav className="desktop-nav" aria-label="Primary navigation">
              {navItems.map(([label, href]) => (
                <a key={href} href={href} data-testid={`link-nav-${label.toLowerCase().replace(' ', '-')}`}>{label}</a>
              ))}
            </nav>
            <a href="#contact" className="site-button button-outline header-cta" data-testid="link-request-assessment">
              Request an assessment <ArrowDownRight size={16} aria-hidden="true" />
            </a>
            <button type="button" className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="mobile-nav" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} data-testid="button-mobile-menu">
              {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
          <nav id="mobile-nav" className="site-container mobile-nav" aria-label="Mobile navigation" hidden={!menuOpen}>
            {navItems.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} data-testid={`link-mobile-${label.toLowerCase().replace(' ', '-')}`}>{label}</a>
            ))}
            <a href="#contact" onClick={() => setMenuOpen(false)} className="site-button button-primary" data-testid="link-mobile-assessment">
              Request an assessment <ArrowRight size={16} aria-hidden="true" />
            </a>
          </nav>
        </header>

        <main id="top">
          <section className="site-hero">
            <div className="site-container hero-layout">
              <div className="hero-intro">
                <p className="section-label">{businessLocation}</p>
                <h1>Protection<br /><span>under control.</span></h1>
                <p className="hero-description">K9 Protective Services is an Australian company providing canine security for businesses, sites, events and private clients who require a calm, capable presence. Our teams are briefed and ready to act.</p>
                <div className="hero-actions">
                  <a href="#contact" className="site-button button-primary" data-testid="link-hero-enquiry">Start a conversation <ArrowRight size={17} aria-hidden="true" /></a>
                  <a href="#services" className="site-button button-outline" data-testid="link-hero-services">View services</a>
                </div>
                <a href="#night-patrols" className="site-link hero-service-link">
                  Gold Coast K9 night patrols <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
              <div className="hero-photo">
                <img src="/northline-hero.jpg" alt="" width="1024" height="1024" fetchPriority="high" decoding="async" onError={(event) => {
                  if (!event.currentTarget.src.endsWith('/k9-hero.jpg')) {
                    event.currentTarget.src = '/k9-hero.jpg';
                  }
                }} />
              </div>
            </div>
          </section>

          <div className="principles">
            <ul className="site-container">
              {['Visible capability', 'Handlers with judgement', 'Documented every shift', 'Ready when required'].map((label, index) => (
                <li key={label} data-testid={`text-principle-0${index + 1}`}><Check size={16} aria-hidden="true" />{label}</li>
              ))}
            </ul>
          </div>

          <section id="services" className="site-section services">
            <div className="site-container">
              <div className="section-intro">
                <div>
                  <p className="section-label">Services</p>
                  <h2>A security presence built for real conditions.</h2>
                </div>
                <p>Our teams work at gates, along perimeters and alongside your people to help prevent incidents.</p>
              </div>
              <div className="services-layout">
                <div className="service-grid">
                  {serviceItems.map(({ number, title, copy, icon: Icon }) => (
                    <article key={title} className="service-card" data-testid={`card-service-${number}`}>
                      <span className="service-icon"><Icon size={22} strokeWidth={1.75} aria-hidden="true" /></span>
                      <div>
                        <h3>{title}</h3>
                        <p>{copy}</p>
                      </div>
                    </article>
                  ))}
                </div>
                <article id="night-patrols" className="service-card service-feature">
                  <div className="feature-copy">
                    <span className="service-icon"><Moon size={22} strokeWidth={1.75} aria-hidden="true" /></span>
                    <h3>K9 night patrols for Gold Coast construction sites</h3>
                    <p>Start with a free walk-through and trial night to see how our overnight K9 patrols work.</p>
                    <a href="#contact" className="site-link" data-testid="link-services-consultation">Arrange a walk-through <ArrowRight size={16} aria-hidden="true" /></a>
                  </div>
                  <img src="/k9-hero.jpg" alt="A security dog and handler outside a commercial building" width="1024" height="1024" loading="lazy" decoding="async" />
                </article>
              </div>
            </div>
          </section>

          <section className="site-section standards">
            <div className="site-container standards-layout">
              <div className="standards-copy">
                <div id="about">
                  <p className="section-label">About</p>
                  <h2>{businessName}</h2>
                  <p>K9 Protective Services is a K9 security business based on the Gold Coast, Queensland, with a focus on construction-site night patrols.</p>
                </div>
                <blockquote className="standards-quote">“Quiet enough to fit in. Capable enough to change the outcome.”</blockquote>
              </div>
              <div id="standard" className="standards-copy standards-panel">
                <p className="section-label">Our standard</p>
                <h3>Professionalism is a behaviour.</h3>
                <p>We bring preparation, judgement and a calm approach to vulnerable situations.</p>
                <ul className="standards-list">
                  {['Licensing and insurance details on request', 'Scenario-led K9 training', 'Briefings built around you', 'Incident-ready reporting'].map((item) => (
                    <li key={item}><Check size={16} aria-hidden="true" />{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section id="approach" className="site-section approach">
            <div className="site-container">
              <div className="section-intro">
                <div>
                  <p className="section-label">Our approach</p>
                  <h2>Clear from the first call.</h2>
                </div>
                <p>A straightforward process that takes the unknowns out of protective security.</p>
              </div>
              <ol className="approach-grid">
                {[
                  ['01', 'Listen first', 'We learn the site, the people, the pressures and the outcome you need.'],
                  ['02', 'Build the brief', 'Your plan balances visibility, discretion, response and budget.'],
                  ['03', 'Stay accountable', 'Your handler reports clearly, reviews regularly and keeps improving.'],
                ].map(([number, title, copy]) => (
                  <li key={number} data-testid={`card-approach-${number}`}>
                    <span className="step-number" aria-hidden="true">{number}</span>
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="site-section faq">
            <div className="site-container faq-layout">
              <h2>Frequently asked questions</h2>
              <div className="faq-list">
                {faqs.map(([question, answer], index) => (
                  <div key={question} className="faq-item">
                    <h3>
                      <button type="button" aria-expanded={openFaq === index} aria-controls={`faq-answer-${index}`} onClick={() => setOpenFaq(openFaq === index ? null : index)} data-testid={`button-faq-${index}`}>
                        {question} <ChevronDown size={19} aria-hidden="true" />
                      </button>
                    </h3>
                    <p id={`faq-answer-${index}`} data-testid={`text-faq-answer-${index}`} hidden={openFaq !== index}>{answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="contact" className="site-section contact">
            <div className="site-container contact-layout">
              <div className="contact-copy">
                <h2>Contact us</h2>
                <p>Get in touch for a site assessment, an event brief, a confidential conversation, or a free construction-site walk-through and trial night. We respond to enquiries within <strong>{responseTime}</strong>.</p>
                <div className="contact-details">
                  <p><strong>{businessName}</strong><br />{businessLocation}</p>
                  <p><a href={businessPhone.href}>{businessPhone.display}</a></p>
                  <p><a href={`mailto:${businessEmail}`}>{businessEmail}</a></p>
                  <p>ABN {abn}<br />NSW Master Licence {nswLicence}</p>
                </div>
              </div>
              <div className="form-card">
                {submitted ? (
                  <div className="form-success" role="status" data-testid="status-enquiry-success">
                    <span className="service-icon"><Check size={25} aria-hidden="true" /></span>
                    <h3>Message received.</h3>
                    <p>Thank you, {formState.name.split(' ')[0] || 'there'}. Your enquiry has been received. We will respond within {responseTime}.</p>
                    <button type="button" className="site-link" onClick={() => {
                      setSubmitted(false);
                      setFormState({ name: '', email: '', service: '', message: '' });
                    }} data-testid="button-send-another">Send another enquiry <ArrowRight size={16} aria-hidden="true" /></button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="enquiry-form" noValidate>
                    <h3>Tell us what needs protecting.</h3>
                    <div className="form-row">
                      <label>
                        Your name
                        <input required autoComplete="name" value={formState.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="Full name" data-testid="input-enquiry-name" />
                      </label>
                      <label>
                        Email address
                        <input required type="email" autoComplete="email" value={formState.email} onChange={(event) => updateForm('email', event.target.value)} placeholder="you@company.com" data-testid="input-enquiry-email" />
                      </label>
                    </div>
                    <label>
                      What can we help with?
                      <select required value={formState.service} onChange={(event) => updateForm('service', event.target.value)} data-testid="select-enquiry-service">
                        <option value="">Select a service</option>
                        {serviceItems.map(({ title }) => <option key={title} value={title}>{title}</option>)}
                        <option value={patrolService}>{patrolService}</option>
                        <option value="Not sure yet">Not sure yet</option>
                      </select>
                    </label>
                    <label>
                      A little about the brief
                      <textarea required rows={4} value={formState.message} onChange={(event) => updateForm('message', event.target.value)} placeholder="Location, timing and what you need..." data-testid="textarea-enquiry-message" />
                    </label>
                    {submitError && <p className="form-error" role="alert">{submitError}</p>}
                    <button type="submit" className="site-button button-dark" disabled={submitting} data-testid="button-submit-enquiry">
                      {submitting ? 'Sending...' : 'Submit enquiry'} <ArrowRight size={17} aria-hidden="true" />
                    </button>
                    <p className="form-note">We will only use these details to respond to your enquiry. No marketing list, no automated follow-up.</p>
                  </form>
                )}
              </div>
            </div>
          </section>
        </main>
      </div>
    );
}
function Footer() {
    return (
      <footer className="site site-footer">
        <div className="site-container">
          <div className="footer-main">
            <div>
              <Brand footer />
              <p>Disciplined canine security for places, people and peace of mind.</p>
            </div>
            <div className="footer-links">
              <a href={businessPhone.href}>{businessPhone.display}</a>
              <a href={`mailto:${businessEmail}`} data-testid="link-footer-email">{businessEmail}</a>
              <a href="/#contact" data-testid="link-footer-enquiry">Contact {businessName}</a>
              <p>Assessments by appointment</p>
            </div>
          </div>
          <div className="footer-bottom">
            <ul aria-label="Business details">
              <li>ABN {abn}</li>
              <li>NSW Master Licence {nswLicence}</li>
              <li>{businessLocation}</li>
            </ul>
            <p>© {new Date().getFullYear()} {businessName}</p>
          </div>
        </div>
      </footer>
    );
}
function Router() {
    return <RoutedErrorBoundary><Switch><Route path="/" component={Home}/><Route component={NotFound}/></Switch><Footer /></RoutedErrorBoundary>;
}
function RoutedErrorBoundary({ children }) {
    const [location] = useLocation();
    return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}
function App() {
    return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>;
}
export default App;


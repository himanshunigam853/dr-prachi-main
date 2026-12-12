import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { api } from "./api";
import { dummyGastroBlogs } from "./data/dummyGastroBlogs";

const generatedGastroPosts = dummyGastroBlogs.map((post) => ({
  ...post,
  _id: `dummy-${post.slug}`,
}));

const fallbackPosts = [
  ...generatedGastroPosts,
  {
    _id: "wellness",
    slug: "health-check-up-guide",
    title: "How often should you get a health check-up?",
    category: "Wellness",
    excerpt:
      "A practical guide to making preventive care part of your routine.",
    image:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1400&q=85",
    content:
      "<p>Regular health check-ups help you understand your baseline and notice small changes early.</p><h2>Make prevention part of your routine</h2><p>For most healthy adults, an annual visit is a useful starting point. Your clinician may suggest a different schedule based on your age, family history, medicines, and personal risk factors.</p><h2>What to bring to your visit</h2><ul><li>A list of current medicines and supplements</li><li>Any questions or symptoms you have noticed</li><li>Recent test reports, if available</li></ul><p>The best check-up is a conversation. Share what has changed and ask which screenings are right for you.</p>",
  },
  {
    _id: "nutrition",
    slug: "building-a-healthier-plate",
    title: "Building a healthier plate, one meal at a time",
    category: "Nutrition",
    excerpt:
      "Easy ways to make everyday meals more balanced without overthinking them.",
    image:
      "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1400&q=85",
    content:
      "<p>Healthy eating does not need to be complicated. A few simple additions can make everyday meals more nourishing and satisfying.</p><h2>Use a simple plate guide</h2><p>Try filling half your plate with vegetables or fruit, one quarter with protein, and one quarter with grains or other sources of energy. Add water and adjust portions to suit your needs.</p><h2>Choose consistency over perfection</h2><p>Small choices repeated over time matter more than a perfect meal. Keep convenient ingredients at home and make one balanced swap at a time.</p>",
  },
  {
    _id: "sleep",
    slug: "simple-sleep-habits",
    title: "Simple habits that support better sleep",
    category: "Mind & body",
    excerpt:
      "Small changes that can help your body settle into a calmer rhythm.",
    image:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1400&q=85",
    content:
      "<p>Better sleep often starts with a predictable wind-down routine rather than a dramatic change.</p><h2>Give your body a clear signal</h2><p>Keep a regular sleep and wake time, dim bright lights in the evening, and choose a calming activity such as reading or gentle stretching.</p><h2>Make the bedroom work for you</h2><p>A cool, quiet, comfortable room can make it easier to settle. If sleep problems continue or affect your daily life, speak with a healthcare professional.</p>",
  },
];

function mergeWithGeneratedPosts(apiPosts = []) {
  const apiSlugs = new Set(apiPosts.map((post) => post.slug));
  return [
    ...apiPosts,
    ...generatedGastroPosts.filter((post) => !apiSlugs.has(post.slug)),
  ];
}

const digestiveProblems = [
  {
    title: "Acidity & Acid Reflux",
    text: "Frequent heartburn, chest burning, or sour taste in your mouth?",
    image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=700&q=85",
  },
  {
    title: "Gas & Bloating",
    text: "Feeling uncomfortable or bloated after meals?",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=700&q=85",
  },
  {
    title: "Stomach Pain",
    text: "Experiencing frequent abdominal pain or discomfort?",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=700&q=85",
  },
  {
    title: "Constipation",
    text: "Having difficulty with regular bowel movements?",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=85",
  },
  {
    title: "Loose Motions & IBS",
    text: "Facing frequent loose stools or irregular bowel habits?",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=85",
  },
  {
    title: "Liver Problems",
    text: "Concerned about fatty liver or abnormal liver test results?",
    image: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&w=700&q=85",
  },
];

function Header({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header>
      <div className="container nav">
        <Link className="brand" to="/" onClick={closeMenu}>
          <img className="brand-logo" src={`${import.meta.env.BASE_URL}images/dr-prachi-daga-logo.png`} alt="Dr. Prachi Daga Gastroenterologist" />
        </Link>
        <button
          className={`menu-toggle ${menuOpen ? "open" : ""}`}
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav id="primary-navigation" className={menuOpen ? "mobile-open" : ""}>
          <NavLink to="/" onClick={closeMenu}>Home</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About us</NavLink>
          <NavLink to="/services" onClick={closeMenu}>Services</NavLink>
          <NavLink to="/blog" onClick={closeMenu}>Blog</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact us</NavLink>
        </nav>
        <div className={`nav-actions ${menuOpen ? "mobile-open" : ""}`}>
        {user ? (
          <>
            <Link className="nav-cta" to="/dashboard" onClick={closeMenu}>
              Dashboard ↗
            </Link>
            <button className="text-button" onClick={() => { closeMenu(); onLogout(); }}>
              Logout
            </button>
          </>
        ) : (
          <Link className="nav-cta" to="/login" onClick={closeMenu}>
            Login ↗
          </Link>
        )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <Link className="brand footer-brand" to="/">
            <img className="brand-logo" src={`${import.meta.env.BASE_URL}images/dr-prachi-daga-logo.png`} alt="Dr. Prachi Daga Gastroenterologist" />
          </Link>
          <p>Personalized gastroenterology care for better digestion, lasting comfort, and a healthier everyday life.</p>
          <div className="footer-socials" aria-label="Follow us on social media">
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm10.5 1.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" /></svg>
            </a>
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-3.3 0-5 1.9-5 5v3H6v4h3v8h4v-8h3.3l.7-4h-4V9c0-.7.3-1 1-1Z" /></svg>
            </a>
            <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.1a3 3 0 0 0-2.1-2.2C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.9a3 3 0 0 0 2.1 2.2c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.2 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9ZM9.7 15.3V8.7l6 3.3-6 3.3Z" /></svg>
            </a>
            <a href="https://wa.me/919580246548" target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.6 4.2 1.7 6L.2 24l6.4-1.7a11.8 11.8 0 0 0 5.5 1.4h.1c6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.3-6.2-3.5-8.4Zm-8.4 18.2h-.1c-1.7 0-3.4-.5-4.8-1.3l-.3-.2-3.8 1 1-3.7-.2-.4a9.8 9.8 0 1 1 8.2 4.6Zm5.4-7.3c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-1.8-.9-3-1.6-4.2-3.6-.3-.5.3-.5.8-1.5.1-.2.1-.4 0-.6s-.7-1.7-.9-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6 0 1.5 1.1 2.9 1.2 3.1.2.2 2.1 3.3 5.1 4.6 1.9.8 2.3.7 2.7.7.4 0 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4Z" /></svg>
            </a>
          </div>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/about">About us</Link>
          <Link to="/services">Services</Link>
          <Link to="/blog">Health journal</Link>
        </div>
        <div>
          <h4>Our care</h4>
          <Link to="/services">Acidity & Reflux</Link>
          <Link to="/services">IBS & Bloating</Link>
          <Link to="/services">Liver Care</Link>
          <Link to="/services">Digestive Wellness</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <span>Mon – Sat · 9 AM – 7 PM</span>
          <span>Gomti Nagar, Lucknow</span>
          <a href="tel:+919580246548">+91 95802 46548</a>
          <Link className="footer-appointment" to="/contact#appointment-form">Book an appointment →</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 Dr. Prachi Daga. All rights reserved.</span>
        <span>Thoughtful care, close to home.</span>
      </div>
    </footer>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function Layout({ children, user, onLogout }) {
  return (
    <>
      <ScrollToTop />
      <Header user={user} onLogout={onLogout} />
      {children}
      <Footer />
    </>
  );
}
function PageHero({ eyebrow, title, children, image }) {
  const content = (
    <div>
      <div className="eyebrow">{eyebrow}</div>
      <h1 dangerouslySetInnerHTML={{ __html: title }} />
      <p>{children}</p>
    </div>
  );
  return (
    <section className={`page-hero ${image ? "page-hero-with-image" : ""}`}>
      <div className={image ? "container page-hero-grid" : "container"}>
        {content}
        {image && <img className="page-hero-image" src={image} alt="Gastroenterology consultation and digestive health care" />}
      </div>
    </section>
  );
}
function ServiceCard({ icon, title, text }) {
  return (
    <article className="card">
      <div className="card-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

function DigestiveProblems() {
  return (
    <section className="problem-section">
      <div className="container problem-panel">
        <div className="problem-heading">
          <div className="eyebrow">Understand your symptoms</div>
          <h2>Are You Struggling with Digestive Health Problems?</h2>
          <p>
            Don't ignore recurring stomach and digestive problems. Timely
            consultation can help identify the cause and guide appropriate
            treatment.
          </p>
        </div>
        <div className="problem-grid">
          {digestiveProblems.map((problem) => (
            <article className="problem-card" key={problem.title}>
              <div
                className="problem-card-image"
                role="img"
                aria-label={problem.title}
              />
              <h3>{problem.title}</h3>
              <p>{problem.text}</p>
            </article>
          ))}
        </div>
        <div className="problem-cta">
          <strong>Experiencing Any of These Symptoms?</strong>
          <Link className="button primary" to="/contact#appointment-form">
            Consult a Gastroenterologist
          </Link>
        </div>
      </div>
    </section>
  );
}

const careSolutions = [
  ["01", "Expert Consultation", "We listen to your concerns, understand your symptoms, and review your medical history.", "◌"],
  ["02", "Detailed Diagnosis", "We recommend appropriate medical tests when needed to identify the underlying cause.", "▣"],
  ["03", "Personalized Treatment", "We develop a treatment plan based on your health condition and individual needs.", "⌁"],
  ["04", "Diet & Lifestyle Guidance", "We guide you on healthy eating habits and lifestyle changes to support better digestion.", "♨"],
  ["05", "Long-Term Digestive Care", "We focus on managing your symptoms and supporting your long-term digestive health.", "♡"],
  ["06", "Regular Follow-Up", "We monitor your progress and adjust your treatment whenever necessary.", "✓"],
];

function CareSolutions() {
  return (
    <section className="solution-section">
      <div className="container solution-panel">
        <div className="solution-heading">
          <div className="eyebrow">Your journey to better digestive health</div>
          <h2>How We Help You Improve Your Digestive Health</h2>
          <p>
            From understanding your symptoms to identifying the underlying cause,
            we provide personalized care to help you manage your digestive health.
          </p>
        </div>
        <div className="solution-grid">
          {careSolutions.map(([number, title, text, icon]) => (
            <article className="solution-card" key={number}>
              <div className="solution-card-top">
                <span className="solution-icon">{icon}</span>
                <span className="solution-number">{number}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="solution-cta">
          <div>
            <strong>Take the First Step Towards Better Digestive Health</strong>
            <span>Get professional guidance for your stomach, liver, and digestive health concerns.</span>
          </div>
          <Link className="button primary" to="/contact">Book Your Consultation Today →</Link>
        </div>
      </div>
    </section>
  );
}

const healthBenefits = [
  ["♡", "Relief from Digestive Discomfort", "Manage stomach pain, acidity, gas, and bloating with appropriate medical treatment."],
  ["♜", "Enjoy Your Meals with Confidence", "Receive personalized dietary guidance to manage food-related digestive problems."],
  ["⌁", "Improved Digestive Function", "Support healthy digestion and better bowel habits through appropriate treatment and lifestyle changes."],
  ["▣", "Better Daily Routine", "Manage digestive symptoms that interfere with your work, travel, and everyday activities."],
  ["◇", "Long-Term Health Management", "Address underlying health concerns and manage recurring digestive problems."],
  ["◉", "Improved Quality of Life", "Feel more comfortable and confident in your daily life with ongoing medical care."],
];

function HealthBenefits() {
  return (
    <section className="benefits-section">
      <div className="container benefits-shell">
        <div className="benefits-intro">
          <div className="eyebrow">Better digestion, better life</div>
          <h2>Feel Better. Live Better.</h2>
          <p>
            Personalized gastroenterology care to reduce digestive discomfort,
            improve your daily routine, and support long-term health.
          </p>
          <div className="benefits-quote">
            <span>“</span>
            <strong>Your comfort and confidence are part of your treatment.</strong>
          </div>
        </div>
        <div className="benefits-list">
          {healthBenefits.map(([icon, title, text]) => (
            <article className="benefit-item" key={title}>
              <span className="benefit-icon">{icon}</span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="container benefits-bottom">
        <div>
          <strong>Take a step towards a healthier, happier life.</strong>
          <span>Consult a gastroenterologist for personalized digestive health care.</span>
        </div>
        <Link className="button secondary" to="/contact#appointment-form">Book Your Appointment →</Link>
      </div>
    </section>
  );
}

const testimonials = [
  ["RS", "Rahul Sharma", "I had been struggling with acidity for months. The consultation was patient, clear, and the treatment made a real difference.", "Acidity & Reflux"],
  ["PG", "Priya Gupta", "The diet guidance was practical and easy to follow. I feel much more comfortable after meals now.", "Digestive Care"],
  ["AM", "Ankit Mishra", "Everything was explained in simple language. I finally understood what was causing my recurring stomach pain.", "Stomach Pain"],
  ["NK", "Neha Kapoor", "The follow-up care was excellent. My symptoms were monitored properly and my routine has improved a lot.", "IBS Management"],
  ["VS", "Vikram Singh", "A professional and reassuring experience from the first appointment. I would definitely recommend the clinic.", "Liver Care"],
  ["AS", "Anjali Srivastava", "Warm consultation, quick guidance, and a treatment plan that suited my lifestyle. I feel confident again.", "Wellness Care"],
];

function Testimonials() {
  const reviewCards = [...testimonials, ...testimonials];
  return (
    <section className="testimonials-section">
      <div className="container testimonials-heading">
        <div className="eyebrow">Trusted by patients</div>
        <h2>Care that people feel good about.</h2>
        <p>Real experiences from people who chose clearer answers and better digestive health.</p>
      </div>
      <div className="testimonial-marquee" aria-label="Patient testimonials">
        <div className="testimonial-track">
          {reviewCards.map(([initials, name, text, category], index) => (
            <article className="testimonial-card" key={`${name}-${index}`}>
              <div className="testimonial-top">
                <span className="testimonial-avatar">{initials}</span>
                <div>
                  <strong>{name}</strong>
                  <span>{category}</span>
                </div>
                <b className="testimonial-stars">★★★★★</b>
              </div>
              <p>“{text}”</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const faqs = [
  ["When should I consult a gastroenterologist?", "You should consider a consultation for persistent acidity, stomach pain, bloating, constipation, loose motions, blood in stool, unexplained weight loss, or recurring digestive symptoms."],
  ["What digestive problems do you treat?", "We provide guidance for acidity and reflux, IBS, gas and bloating, constipation, liver concerns, gallbladder problems, and other common digestive conditions."],
  ["Do I need any tests before my appointment?", "Usually, no. Bring any previous reports, prescriptions, and a list of your current medicines. Appropriate tests can be recommended after understanding your symptoms."],
  ["Can diet and lifestyle changes improve digestion?", "Yes. Personalized meal timing, food choices, hydration, sleep, and activity can support treatment and reduce many digestive symptoms."],
  ["How long does a consultation take?", "Most consultations take enough time to understand your symptoms, medical history, and concerns clearly. The exact duration depends on your condition."],
  ["Will I need regular follow-up visits?", "Follow-up depends on your symptoms and treatment plan. Regular reviews can help monitor progress and adjust care when needed."],
];

function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <section className="faq-section">
      <div className="container faq-layout">
        <div className="faq-intro">
          <div className="eyebrow">Answers made simple</div>
          <h2>Frequently Asked Questions</h2>
          <p>
            Have a question about digestive health or your consultation? Find
            a clear answer below, or speak with our care team directly.
          </p>
          <Link className="button primary" to="/contact">Talk to Our Team →</Link>
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <div className={`faq-item ${openIndex === index ? "open" : ""}`} key={question}>
              <button type="button" onClick={() => setOpenIndex(openIndex === index ? -1 : index)}>
                <span>{question}</span>
                <b>{openIndex === index ? "−" : "+"}</b>
              </button>
              {openIndex === index && <p>{answer}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactCTA() {
  return (
    <section className="contact-cta-section">
      <div className="container contact-cta-card">
        <div className="contact-cta-copy">
          <div className="eyebrow">Your health deserves clarity</div>
          <h2>Ready to feel better after every meal?</h2>
          <p>
            Share your symptoms with our team and take the first step towards
            personalized digestive care.
          </p>
          <div className="contact-cta-actions">
            <Link className="button primary" to="/contact#appointment-form">Book an Appointment →</Link>
            <Link className="button light-button" to="/contact">Send an Enquiry</Link>
          </div>
        </div>
        <div className="contact-cta-info">
          <span className="contact-cta-icon">✦</span>
          <strong>We are here to help</strong>
          <p>Mon – Sat · 9:00 AM – 7:00 PM</p>
          <a href="tel:+919580246548">+91 95802 46548</a>
          <small>Quick responses for appointment and consultation queries.</small>
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">Expert care for better digestive health</div>
            <h1>
              Expert Gastroenterologist in Lucknow for <em>Digestive Health</em>
            </h1>
            <p>
              Get expert consultation and personalized treatment for stomach,
              liver, and digestive disorders.
            </p>
            <p className="hero-offer">Special Offer: Get 10% Off on Medicines*</p>
            <div className="actions">
              <Link className="button primary" to="/contact#appointment-form">
                Book an Appointment
              </Link>
              <a className="button secondary" href="tel:+919580246548">
                Call Now
              </a>
            </div>
            <div className="trust">
              <span>*Terms and conditions apply.</span>
            </div>
          </div>
          <div className="hero-image" />
        </div>
      </section>
      <DigestiveProblems />
      <HealthBenefits />
      <Testimonials />
      <FAQ />
      <ContactCTA />
    </>
  );
}
function About() {
  return (
    <>
      <PageHero
        eyebrow="About Dr. Prachi Daga"
        title="Digestive care with <em>clarity.</em>"
      >
        Personalized gastroenterology care for stomach, liver, and digestive
        health problems in Gomti Nagar, Lucknow.
      </PageHero>
      <section className="section">
        <div className="container two-col">
          <div className="feature-image" />
          <div>
            <div className="eyebrow">Dr. Prachi Daga – Gastroenterologist</div>
            <h2>Your digestive health is our priority.</h2>
            <p>
              Dr. Prachi Daga provides personalized gastroenterology care for
              patients experiencing stomach, liver, and digestive health
              problems in Lucknow.
            </p>
            <p>
              Her patient-focused approach emphasizes understanding symptoms,
              identifying underlying causes, and recommending appropriate
              treatment based on individual health needs.
            </p>
            <p>
              From acidity, gas, bloating, and constipation to complex
              gastrointestinal conditions, the focus is comprehensive medical
              guidance, effective symptom management, and long-term digestive
              wellness.
            </p>
            <ul className="check-list">
              <li>Compassionate, patient-focused care</li>
              <li>Clear patient education and guidance</li>
              <li>Healthy lifestyle habits for lasting wellness</li>
            </ul>
            <Link className="button primary about-cta" to="/contact#appointment-form">
              Book an Appointment with Dr. Prachi Daga →
            </Link>
          </div>
        </div>
      </section>
      <section className="why-choose-section">
        <div className="container why-choose-layout">
          <div className="why-choose-intro">
            <div className="eyebrow">Why choose us</div>
            <h2>Care that puts your comfort first.</h2>
            <p>
              Your digestive health deserves time, attention, and a treatment
              plan that feels right for your everyday life.
            </p>
            <Link className="button primary" to="/contact">
              Book a Consultation →
            </Link>
          </div>
          <div className="why-choose-grid">
            <article className="why-card"><span>01</span><h3>Patient-first listening</h3><p>We understand your symptoms and concerns before recommending the next step.</p></article>
            <article className="why-card"><span>02</span><h3>Clear explanations</h3><p>We explain possible causes, tests, and treatment options in simple language.</p></article>
            <article className="why-card"><span>03</span><h3>Personalized care</h3><p>Your treatment plan is shaped around your health needs, routine, and goals.</p></article>
            <article className="why-card"><span>04</span><h3>Long-term wellness</h3><p>We support healthy habits and follow-up care for lasting digestive health.</p></article>
          </div>
        </div>
      </section>
      <section className="trust-stats-section">
        <div className="container trust-stats-header">
          <div>
            <div className="eyebrow">Care you can trust</div>
            <h2>A thoughtful approach at every step.</h2>
          </div>
          <p>Clear guidance, personal attention, and practical support for your digestive health journey.</p>
        </div>
        <div className="container trust-stats-grid">
          <article className="trust-stat"><strong>1:1</strong><span>Personal consultation</span><p>Time to understand your symptoms and concerns.</p></article>
          <article className="trust-stat"><strong>6+</strong><span>Digestive care areas</span><p>Support for stomach, liver, bowel, and related concerns.</p></article>
          <article className="trust-stat"><strong>Mon–Sat</strong><span>Clinic availability</span><p>Convenient care through the week for your routine.</p></article>
          <article className="trust-stat"><strong>3-step</strong><span>Care approach</span><p>Understand, treat, and support long-term wellness.</p></article>
        </div>
      </section>
    </>
  );
}
const gastroServices = [
  ["01", "Acidity & Acid Reflux", "Personalized care for heartburn, sour taste, chest burning, and reflux symptoms.", "◌"],
  ["02", "Gas & Bloating", "Understand the cause of recurring gas, heaviness, and bloating after meals.", "✦"],
  ["03", "IBS Management", "Practical medical, diet, and lifestyle guidance for irregular bowel habits and IBS symptoms.", "⌁"],
  ["04", "Constipation Care", "Support for difficult or infrequent bowel movements with a plan suited to your routine.", "≋"],
  ["05", "Stomach Pain Evaluation", "Careful evaluation of recurring abdominal pain, discomfort, and related warning signs.", "♡"],
  ["06", "Liver & Fatty Liver Care", "Guidance for fatty liver, abnormal liver tests, hepatitis, and long-term liver wellness.", "◇"],
  ["07", "Gallbladder Problems", "Medical support for gallstones, gallbladder discomfort, and digestive symptoms.", "◆"],
  ["08", "Endoscopy Guidance", "Clear advice about investigations, referrals, reports, and the next steps in your care.", "▣"],
];

function Services() {
  return (
    <>
      <PageHero
        eyebrow="Gastroenterology & Digestive Health Services in Lucknow"
        title="Comprehensive care for <em>stomach, liver & digestive disorders.</em>"
        image="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85"
      >
        <>
          <span className="hero-subheading">Comprehensive Care for Stomach, Liver & Digestive Disorders</span>
          <br />
          Dr. Prachi Daga provides personalized gastroenterology care in Gomti
          Nagar, Lucknow. From common digestive problems to complex
          gastrointestinal disorders, our approach focuses on accurate
          diagnosis, appropriate treatment, and long-term digestive health
          management.
          <br />
          <Link className="button primary hero-page-cta" to="/contact">Book Your Consultation</Link>
        </>
      </PageHero>
      <section className="section">
        <div className="container">
          <div className="section-heading services-intro">
            <div>
              <div className="eyebrow">Our medical services</div>
              <h2>Comprehensive Treatment for Stomach, Liver &amp; Digestive Disorders</h2>
            </div>
            <p>
              Personalized medical care for your digestive health needs, from
              common stomach symptoms and bowel concerns to liver and complex
              gastrointestinal conditions. Our approach focuses on clear
              diagnosis, appropriate treatment, and long-term wellness.
            </p>
          </div>
          <div className="gastro-service-grid">
            {gastroServices.map(([number, title, text, icon]) => (
              <article className="gastro-service-card" key={title}>
                <div className="gastro-service-image" role="img" aria-label={`${title} illustration`} />
                <div className="gastro-service-top"><span>{icon}</span><b>{number}</b></div>
                <h3>{title}</h3>
                <p>{text}</p>
                <Link to="/contact">Enquire now <span>→</span></Link>
              </article>
            ))}
          </div>
          <div className="services-bottom-cta">
            <div><strong>Not sure which service you need?</strong><span>Tell us about your symptoms and our team will guide you.</span></div>
            <Link className="button primary" to="/contact">Talk to Our Team →</Link>
          </div>
        </div>
      </section>
    </>
  );
}

function Blog() {
  const [posts, setPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All Articles");
  const topicFilters = [
    "All Articles",
    "Acidity & GERD",
    "Digestive Health",
    "Liver Health",
    "IBS",
    "Nutrition",
    "Gut Health",
    "Endoscopy",
  ];
  useEffect(() => {
    api
      .posts()
      .then((data) => setPosts(mergeWithGeneratedPosts(data.posts || [])))
      .catch(() => setPosts(fallbackPosts));
  }, []);
  const availablePosts = posts.length ? posts : fallbackPosts;
  const categoryMap = {
    "Acidity & GERD": ["Acidity & GERD", "Acidity & Acid Reflux"],
    "Digestive Health": ["Digestive Health"],
    "Liver Health": ["Liver Health"],
    IBS: ["IBS", "IBS & Constipation"],
    Nutrition: ["Nutrition"],
    "Gut Health": ["Gut Health"],
    Endoscopy: ["Endoscopy"],
  };
  const visiblePosts =
    activeCategory === "All Articles"
      ? availablePosts
      : availablePosts.filter((post) =>
          (categoryMap[activeCategory] || []).some(
            (category) =>
              category.toLowerCase() === (post.category || "").toLowerCase(),
          ),
        );
  return (
    <>
      <section className="blog-hero-section">
        <div className="container">
          <div className="blog-hero-card">
            <div className="blog-hero-copy">
              <div className="blog-breadcrumb">
                <Link to="/">Home</Link> <span>/</span> Health Blog
              </div>
              <div className="blog-hero-content">
                <div className="eyebrow">Your guide to better digestive health</div>
                <h1>Expert insights for a healthier gut &amp; better life</h1>
                <p>
                  Explore digestive health tips, common symptoms, treatment
                  information, and practical advice from Dr. Prachi Daga.
                </p>
                <Link className="button primary blog-hero-button" to="#health-articles">
                  Explore Health Articles
                </Link>
              </div>
            </div>
            <img
              className="blog-hero-image"
              src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1000&q=85"
              alt="Gastroenterologist providing digestive health guidance"
            />
          </div>
        </div>
      </section>
      <section className="topic-filter-section">
        <div className="container">
          <div className="topic-filter-panel">
            <h2>Explore Health Topics</h2>
            <div className="topic-filter-list" role="group" aria-label="Filter blog posts by topic">
              {topicFilters.map((topic) => (
                <button
                  type="button"
                  className={activeCategory === topic ? "active" : ""}
                  onClick={() => setActiveCategory(topic)}
                  key={topic}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="section blog-list-section">
        <div className="container" id="health-articles">
          <div className="cards blog-grid">
            {visiblePosts.length ? visiblePosts.map((post) => (
              <Link
                className="post-card"
                to={`/blog/${post.slug}`}
                key={post._id || post.slug}
              >
                <div
                  className="post-image"
                  style={{ backgroundImage: `linear-gradient(140deg,rgba(20,53,47,.08),rgba(20,53,47,.2)),url("${articleImage(post)}")` }}
                />
                <small>{post.category || "Clinic notes"}</small>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
              </Link>
            )) : (
              <div className="topic-empty-state">
                No posts are available in this category yet.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function sanitizeHtml(html = "") {
  const template = document.createElement("template");
  template.innerHTML = html;
  template.content
    .querySelectorAll("script,style,iframe,object,embed")
    .forEach((node) => node.remove());
  return template.innerHTML;
}
function articleImage(post) {
  return (
    post.image ||
    post.featuredImage ||
    fallbackPosts.find((item) => item.slug === post.slug)?.image ||
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=85"
  );
}
function readingTime(post) {
  const words = (post.content || post.excerpt || "")
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 180))} min read`;
}
function shareUrl(platform, post) {
  const url = window.location.href;
  const text = encodeURIComponent(post.title);
  const encodedUrl = encodeURIComponent(url);
  if (platform === "whatsapp")
    return `https://wa.me/?text=${text}%20${encodedUrl}`;
  if (platform === "facebook")
    return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  return `https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`;
}
function BlogDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    api
      .post(slug)
      .then((data) => setPost(data.post))
      .catch(() =>
        setPost(fallbackPosts.find((item) => item.slug === slug) || null),
      );
  }, [slug]);
  useEffect(() => {
    api.posts().then((data) => {
      const available = mergeWithGeneratedPosts(data.posts || []).filter(
        (item) => item.slug !== slug,
      );
      setRelatedPosts(available.slice(0, 3));
    }).catch(() => setRelatedPosts(fallbackPosts.filter((item) => item.slug !== slug).slice(0, 3)));
  }, [slug]);
  useEffect(() => {
    if (!post) return;
    document.title = post.metaTitle || post.title;
    const setMeta = (name, content) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.name = name;
        document.head.appendChild(tag);
      }
      tag.content = content || "";
    };
    setMeta("description", post.metaDescription || post.excerpt);
    setMeta("keywords", post.keywords || "");
    return () => {
      document.title = "Aarogya Care Clinic";
    };
  }, [post]);
  const copyLink = async () => {
    try {
      if (navigator.clipboard?.writeText)
        await navigator.clipboard.writeText(window.location.href);
      else {
        const field = document.createElement("textarea");
        field.value = window.location.href;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        document.execCommand("copy");
        field.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  if (!post)
    return (
      <PageHero
        eyebrow="Health journal"
        title="We couldn't find <em>that article.</em>"
      >
        This blog post may have been removed or is not published yet.
        <br />
        <Link className="button secondary" to="/blog">
          Back to blog
        </Link>
      </PageHero>
    );
  return (
    <main className="article section">
      <div className="container article-container">
        <Link className="back-link" to="/blog">
          ← Back to health journal
        </Link>
        <div className="article-hero-card">
          <div className="article-hero-copy">
            <div className="eyebrow">{post.category || "Clinic notes"}</div>
            <h1>{post.title}</h1>
            <p className="article-lede">{post.excerpt}</p>
            <div className="article-meta">
              <span>Published by Dr. Prachi Daga</span>
              <span>•</span>
              <span>
                {post.publishedAt
                  ? new Date(post.publishedAt).toLocaleDateString()
                  : "December 2026"}
              </span>
              <span>•</span>
              <span>{readingTime(post)}</span>
            </div>
          </div>
          <img
            className="article-feature-image"
            src={articleImage(post)}
            alt={post.imageAlt || post.title}
            onError={(event) => {
              event.currentTarget.src = fallbackPosts.find((item) => item.slug === post.slug)?.image || "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=85";
            }}
          />
        </div>
        <div className="article-share">
          <span>Share this article</span>
          <div className="share-actions">
            <a
              className="share-button whatsapp"
              href={shareUrl("whatsapp", post)}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
            <a
              className="share-button facebook"
              href={shareUrl("facebook", post)}
              target="_blank"
              rel="noreferrer"
            >
              Facebook
            </a>
            <a
              className="share-button x-share"
              href={shareUrl("x", post)}
              target="_blank"
              rel="noreferrer"
            >
              X
            </a>
            <button
              className="share-button copy"
              type="button"
              onClick={copyLink}
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        </div>
        <div
          className="article-body"
          dangerouslySetInnerHTML={{
            __html: sanitizeHtml(
              post.content || "<p>This article will be available soon.</p>",
            ),
          }}
        />
        <div className="article-author-card">
          <div className="author-avatar">PD</div>
          <div>
            <div className="eyebrow">About the author</div>
            <h3>Dr. Prachi Daga</h3>
            <p>Gastroenterologist in Gomti Nagar, Lucknow, focused on clear diagnosis, personalized digestive care, and long-term patient wellness.</p>
          </div>
        </div>
        {!!relatedPosts.length && <section className="related-posts">
          <div className="section-heading"><div><div className="eyebrow">Keep reading</div><h2>Related health notes</h2></div><Link className="text-button" to="/blog">View all →</Link></div>
          <div className="cards related-post-grid">
            {relatedPosts.map((related) => <Link className="post-card" to={`/blog/${related.slug}`} key={related._id || related.slug}>
              <div className="post-image" style={{ backgroundImage: `linear-gradient(140deg,rgba(20,53,47,.08),rgba(20,53,47,.2)),url("${articleImage(related)}")` }} />
              <small>{related.category || "Clinic notes"}</small><h3>{related.title}</h3><p>{related.excerpt}</p>
            </Link>)}
          </div>
        </section>}
        <Link className="button secondary" to="/blog">
          ← Back to blog
        </Link>
      </div>
    </main>
  );
}
function Contact() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const location = useLocation();

  useEffect(() => {
    if (location.hash !== "#appointment-form") return;
    const timer = window.setTimeout(() => {
      document
        .getElementById("appointment-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  return (
    <>
      <PageHero
        eyebrow="Appointments & enquiries"
        title="Let’s start your <em>better health journey.</em>"
      >
        Have a digestive health concern or ready to book a consultation with
        Dr. Prachi Daga? Share your details and our team will get back to you.
      </PageHero>
      <section className="section">
        <div className="container contact-layout contact-page-layout">
          <div className="contact-info-stack">
            <div className="contact-panel">
              <div className="eyebrow">Visit the clinic</div>
              <h2>Personal care, close to home.</h2>
              <p>Gomti Nagar, Lucknow<br />Mon – Sat · 9:00 AM – 7:00 PM</p>
              <a className="contact-phone" href="tel:+919580246548">+91 95802 46548</a>
              <div className="contact-quick-links">
                <a href="tel:+919580246548"><span>☎</span><div><strong>Call the clinic</strong><small>Speak with our care team</small></div></a>
                <a href="mailto:care@drprachidaga.com"><span>✉</span><div><strong>Send an email</strong><small>care@drprachidaga.com</small></div></a>
              </div>
            </div>
          </div>
          <form
            id="appointment-form"
            className="panel enquiry-form"
            onSubmit={async (e) => {
              e.preventDefault();
              setSent(false);
              setError("");
              const form = e.currentTarget;
              const payload = Object.fromEntries(new FormData(form).entries());
              try {
                await api.contact(payload);
                setSent(true);
                form.reset();
              } catch (err) {
                setError(err.message);
              }
            }}
          >
            <div className="form-kicker">Book an appointment</div>
            <h2>Tell us how we can help.</h2>
            <p>Fill in the form and our team will contact you to understand your needs and schedule a suitable time.</p>
            <label>
              Full name
              <input name="name" required placeholder="Enter your full name" />
            </label>
            <label>
              Phone number
              <input name="phone" required type="tel" placeholder="Enter your phone number" />
            </label>
            <label>Email address<input name="email" type="email" placeholder="you@example.com" /></label>
            <label>What would you like help with?<select name="reason" defaultValue=""><option value="" disabled>Select a concern</option><option>Acidity or acid reflux</option><option>Gas, bloating or IBS</option><option>Stomach pain</option><option>Liver or gallbladder concern</option><option>General consultation</option></select></label>
            <label>
              Message
              <textarea name="message" placeholder="Tell us briefly about your concern" />
            </label>
            {sent && <p className="success form-success">Thank you! Our team will contact you soon.</p>}
            {error && <p className="error">{error}</p>}
            <button className="button primary">Send enquiry →</button>
          </form>
        </div>
      </section>
    </>
  );
}

function Auth({ mode, onAuth }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const result = isSignup
        ? await api.signup(payload)
        : await api.login(payload);
      onAuth(result.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="eyebrow">Aarogya Care account</div>
        <h1>{isSignup ? "Create your account." : "Welcome back."}</h1>
        <p>
          {isSignup
            ? "Create an author account to manage clinic content."
            : "Login to access the clinic dashboard."}
        </p>
        <form className="auth-form" onSubmit={submit}>
          {isSignup && (
            <label>
              Full name
              <input name="name" required placeholder="Your name" />
            </label>
          )}
          <label>
            Email
            <input
              name="email"
              type="email"
              required
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              minLength="8"
              required
              placeholder="Minimum 8 characters"
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="button primary" disabled={loading}>
            {loading
              ? "Please wait…"
              : isSignup
                ? "Create account ↗"
                : "Login ↗"}
          </button>
        </form>
        <p className="auth-switch">
          {isSignup ? "Already registered?" : "New here?"}{" "}
          <Link to={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Login" : "Create an account"}
          </Link>
        </p>
      </div>
    </main>
  );
}

const emptyForm = {
  title: "",
  category: "Digestive Wellness",
  excerpt: "",
  content: "",
  status: "published",
  metaTitle: "",
  metaDescription: "",
  keywords: "",
  slug: "",
  image: "",
  imageAlt: "",
};
const blogCategories = [
  "Acidity & Acid Reflux",
  "Gas & Bloating",
  "IBS & Constipation",
  "Stomach Pain",
  "Liver & Fatty Liver",
  "Gallbladder Care",
  "Endoscopy & Diagnosis",
  "Digestive Wellness",
  "Patient Education",
];
function RichEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const mediaInputRef = useRef(null);
  const savedRange = useRef(null);
  const [textMode, setTextMode] = useState(false);
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value)
      editorRef.current.innerHTML = value || "";
  }, [value]);
  useEffect(() => {
    const trackSelection = () => {
      const selection = window.getSelection();
      if (
        selection?.rangeCount &&
        editorRef.current?.contains(selection.anchorNode)
      ) {
        savedRange.current = selection.getRangeAt(0).cloneRange();
      }
    };
    document.addEventListener("selectionchange", trackSelection);
    return () => document.removeEventListener("selectionchange", trackSelection);
  }, []);
  const saveSelection = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode))
      savedRange.current = selection.getRangeAt(0).cloneRange();
  };
  const restoreSelection = () => {
    if (!savedRange.current) return;
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(savedRange.current);
  };
  const run = (command, argument = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, argument);
    onChange(editorRef.current?.innerHTML || "");
  };
  const runFromSavedSelection = (command, argument = null) => {
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand(command, false, argument);
    onChange(editorRef.current?.innerHTML || "");
    saveSelection();
  };
  const applyTextStyle = (tagName) => {
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand("formatBlock", false, `<${tagName}>`);
    onChange(editorRef.current?.innerHTML || "");
    saveSelection();
  };
  const addLink = (event) => {
    event.preventDefault();
    saveSelection();
    const url = window.prompt("Paste link URL", "https://");
    if (!url || !editorRef.current) return;
    const range = savedRange.current
      || (window.getSelection()?.rangeCount
        ? window.getSelection().getRangeAt(0).cloneRange()
        : null);
    if (!range || !editorRef.current.contains(range.commonAncestorContainer)) return;
    const link = document.createElement("a");
    const href = /^(https?:\/\/|mailto:|tel:)/i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (range.collapsed) {
      link.textContent = url.trim();
      range.insertNode(link);
    } else {
      link.appendChild(range.extractContents());
      range.insertNode(link);
    }
    editorRef.current.focus();
    const caret = document.createRange();
    caret.setStartAfter(link);
    caret.collapse(true);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(caret);
    savedRange.current = null;
    onChange(editorRef.current.innerHTML);
  };
  const onMediaSelected = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const alt =
      window.prompt("Alt text for this image", file.name) || file.name;
    const reader = new FileReader();
    reader.onload = () =>
      run(
        "insertHTML",
        `<p><img src="${reader.result}" alt="${alt.replace(/"/g, "&quot;")}" /></p>`,
      );
    reader.readAsDataURL(file);
    event.target.value = "";
  };
  const keepSelection = (event, action) => {
    event.preventDefault();
    action();
  };
  return (
    <div className="rich-editor-shell">
      <input
        ref={mediaInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={onMediaSelected}
      />
      <div className="editor-tabs">
        <button
          type="button"
          className={!textMode ? "active" : ""}
          onClick={() => setTextMode(false)}
        >
          Visual
        </button>
        <button
          type="button"
          className={textMode ? "active" : ""}
          onClick={() => setTextMode(true)}
        >
          HTML/Text
        </button>
      </div>
      {!textMode && (
        <div className="editor-toolbar">
          <button
            type="button"
            title="Bold"
            onMouseDown={(e) => keepSelection(e, () => run("bold"))}
          >
            <strong>B</strong>
          </button>
          <button
            type="button"
            title="Italic"
            onMouseDown={(e) => keepSelection(e, () => run("italic"))}
          >
            <em>I</em>
          </button>
          <button
            type="button"
            title="Underline"
            onMouseDown={(e) => keepSelection(e, () => run("underline"))}
          >
            <u>U</u>
          </button>
          <button
            type="button"
            title="Strike"
            onMouseDown={(e) => keepSelection(e, () => run("strikeThrough"))}
          >
            <s>S</s>
          </button>
          <span className="toolbar-divider" />
          <select
            aria-label="Font size"
            defaultValue="3"
            onMouseDown={saveSelection}
            onChange={(e) => runFromSavedSelection("fontSize", e.target.value)}
          >
            <option value="2">Small</option>
            <option value="3">Normal</option>
            <option value="4">Large</option>
            <option value="5">Extra large</option>
            <option value="6">Title</option>
          </select>
          <select
            aria-label="Text style"
            defaultValue="p"
            onMouseDown={saveSelection}
            onChange={(e) => {
              const tagName = e.target.value;
              applyTextStyle(tagName);
              // Reset after each action so selecting the same style again
              // still fires change for the next paragraph.
              e.target.value = "p";
            }}
          >
            <option value="p">Paragraph</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
            <option value="blockquote">Quote</option>
            <option value="pre">Code</option>
          </select>
          <label className="editor-color" title="Text color">
            A
            <input
              type="color"
              defaultValue="#14352f"
              onChange={(e) => run("foreColor", e.target.value)}
            />
          </label>
          <label className="editor-color highlight" title="Highlight">
            H
            <input
              type="color"
              defaultValue="#fff0c2"
              onChange={(e) => run("hiliteColor", e.target.value)}
            />
          </label>
          <span className="toolbar-divider" />
          <button
            type="button"
            onMouseDown={(e) => keepSelection(e, () => run("undo"))}
          >
            ↶
          </button>
          <button
            type="button"
            onMouseDown={(e) => keepSelection(e, () => run("redo"))}
          >
            ↷
          </button>
          <button
            type="button"
            onMouseDown={(e) =>
              keepSelection(e, () => run("insertUnorderedList"))
            }
          >
            • List
          </button>
          <button
            type="button"
            onMouseDown={(e) =>
              keepSelection(e, () => run("insertOrderedList"))
            }
          >
            1. List
          </button>
          <button
            type="button"
            onMouseDown={(e) => keepSelection(e, () => run("outdent"))}
          >
            Outdent
          </button>
          <button
            type="button"
            onMouseDown={(e) => keepSelection(e, () => run("indent"))}
          >
            Indent
          </button>
          <button
            type="button"
            className="toolbar-link-button"
            title="Add hyperlink"
            onMouseDown={addLink}
          >
            🔗
          </button>
          <button
            type="button"
            className="toolbar-unlink-button"
            title="Remove hyperlink"
            onMouseDown={(e) => keepSelection(e, () => run("unlink"))}
          >
            ⛓️‍💥
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              mediaInputRef.current?.click();
            }}
          >
            ▧ Media
          </button>
          <button
            type="button"
            onMouseDown={(e) =>
              keepSelection(e, () => run("insertHorizontalRule"))
            }
          >
            ― Rule
          </button>
          <span className="toolbar-divider" />
          <button
            type="button"
            onMouseDown={(e) => keepSelection(e, () => run("justifyLeft"))}
          >
            Left
          </button>
          <button
            type="button"
            onMouseDown={(e) => keepSelection(e, () => run("justifyCenter"))}
          >
            Center
          </button>
          <button
            type="button"
            onMouseDown={(e) => keepSelection(e, () => run("justifyRight"))}
          >
            Right
          </button>
          <button
            type="button"
            onMouseDown={(e) => keepSelection(e, () => run("justifyFull"))}
          >
            Justify
          </button>
          <button
            type="button"
            className="toolbar-right"
            onMouseDown={(e) => keepSelection(e, () => run("removeFormat"))}
          >
            Clear
          </button>
        </div>
      )}
      <div
        ref={editorRef}
        className={`rich-editor ${textMode ? "text-mode" : ""}`}
        dir="ltr"
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => { onChange(e.currentTarget.innerHTML); saveSelection(); }}
        onMouseUp={saveSelection}
        onKeyUp={saveSelection}
        onBlur={saveSelection}
        data-placeholder="Start writing your article here…"
      />
    </div>
  );
}

function Dashboard({ user }) {
  const [posts, setPosts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activeView, setActiveView] = useState("all");
  const featureImageInputRef = useRef(null);
  const load = () =>
    api
      .managePosts()
      .then((data) => setPosts(data.posts || []))
      .catch((err) => setError(err.message));
  useEffect(() => {
    load();
  }, []);
  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));
  const onFeatureImageSelected = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update("image", reader.result);
    reader.readAsDataURL(file);
    event.target.value = "";
  };
  const addNew = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const edit = (post) => {
    setEditing(post);
    setForm({
      title: post.title || "",
      category: post.category || "",
      excerpt: post.excerpt || "",
      content: post.content || "",
      status: post.status || "published",
      metaTitle: post.metaTitle || "",
      metaDescription: post.metaDescription || "",
      keywords: post.keywords || "",
      slug: post.slug || "",
      image: post.image || "",
      imageAlt: post.imageAlt || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    const plainContent = (form.content || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (form.title.trim().length < 10) return setError("Please add a clear English blog headline of at least 10 characters.");
    if (form.excerpt.trim().length < 40) return setError("Please add an English excerpt of at least 40 characters.");
    if (plainContent.length < 80) return setError("Please write at least 80 characters in the blog editor before publishing.");
    if (form.image && !form.imageAlt.trim()) return setError("Please add alt text for the featured image.");
    const permalink =
      form.slug ||
      form.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    const payload = {
      ...form,
      slug: permalink,
      metaTitle: form.metaTitle || form.title,
      metaDescription: form.metaDescription || form.excerpt,
    };
    try {
      if (editing) await api.updatePost(editing._id, payload);
      else await api.createPost(payload);
      setMessage(
        editing ? "Post updated successfully." : "Post saved successfully.",
      );
      setEditing(null);
      setForm({ ...emptyForm });
      load();
    } catch (err) {
      setError(err.message);
    }
  };
  const moveToDraft = async (post) => {
    if (!window.confirm("Move this post to Drafts?")) return;
    try {
      await api.updatePost(post._id, {
        title: post.title,
        category: post.category,
        excerpt: post.excerpt,
        content: post.content || "",
        slug: post.slug,
        metaTitle: post.metaTitle || post.title,
        metaDescription: post.metaDescription || post.excerpt,
        keywords: post.keywords || "",
        image: post.image || "",
        imageAlt: post.imageAlt || "",
        status: "draft",
      });
      setMessage("Post moved to Drafts.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };
  const moveToTrash = async (post) => {
    if (!window.confirm(`Move “${post.title}” to Trash?`)) return;
    try {
      await api.deletePost(post._id);
      setMessage("Post moved to Trash.");
      if (editing?._id === post._id) addNew();
      load();
    } catch (err) {
      setError(err.message);
    }
  };
  const restoreFromTrash = async (post) => {
    try {
      await api.restorePost(post._id);
      setMessage("Post restored successfully.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };
  const statusOf = (post) => post.status || "published";
  const counts = {
    all: posts.filter((post) => !post.deletedAt).length,
    published: posts.filter((post) => !post.deletedAt && statusOf(post) === "published").length,
    draft: posts.filter((post) => !post.deletedAt && statusOf(post) === "draft").length,
    trash: posts.filter((post) => post.deletedAt).length,
  };
  const visiblePosts =
    activeView === "trash"
      ? posts.filter((post) => post.deletedAt)
      : activeView === "all"
        ? posts.filter((post) => !post.deletedAt)
        : posts.filter((post) => !post.deletedAt && statusOf(post) === activeView);
  const generatedSlug =
    form.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "your-post-title";
  const permalink = form.slug || generatedSlug;
  const seoLength = (value, min, max) =>
    value.length >= min && value.length <= max;
  return (
    <main>
      {message && <div className="dashboard-toast success-toast" role="status">✓ {message}</div>}
      {error && <div className="dashboard-toast error-toast" role="alert">{error}</div>}
      <section className="dashboard-hero">
        <div className="container dashboard-row">
          <div>
            <div className="eyebrow">Clinic admin</div>
            <h1>Content dashboard</h1>
            <p>
              Welcome, {user?.name || "Admin"}. Create helpful content for your
              patients.
            </p>
          </div>
          <Link className="button secondary" to="/blog">
            View blog ↗
          </Link>
        </div>
      </section>
      <section className="dashboard-content">
        <div className="container dashboard-workspace">
          <aside className="dashboard-sidebar">
            <button
              className="button primary add-post-button"
              type="button"
              onClick={addNew}
            >
              ＋ Add New Post
            </button>
            <div className="sidebar-menu">
              <button
                className={activeView === "all" ? "active" : ""}
                onClick={() => setActiveView("all")}
                type="button"
              >
                <span>All Posts</span>
                <b>{counts.all}</b>
              </button>
              <button
                className={activeView === "published" ? "active" : ""}
                onClick={() => setActiveView("published")}
                type="button"
              >
                <span>Published</span>
                <b>{counts.published}</b>
              </button>
              <button
                className={activeView === "draft" ? "active" : ""}
                onClick={() => setActiveView("draft")}
                type="button"
              >
                <span>Drafts</span>
                <b>{counts.draft}</b>
              </button>
              <button
                className={activeView === "trash" ? "active" : ""}
                onClick={() => setActiveView("trash")}
                type="button"
              >
                <span>Trash</span>
                <b>{counts.trash}</b>
              </button>
            </div>
          </aside>
          <div className="dashboard-main">
            <form className="blog-form-modern" onSubmit={submit}>
              <div className="blog-form-section">
                <div className="blog-form-heading"><span>1</span><h2>Headline &amp; SEO</h2></div>
                <div className="blog-form-grid">
                  <label>Blog headline <small>Clear English title</small><input value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="Enter your English blog headline" required /></label>
                  <label>Meta title <small>{form.metaTitle.length}/60 characters</small><input maxLength="60" value={form.metaTitle} onChange={(e) => update("metaTitle", e.target.value)} placeholder="SEO title for Google" /></label>
                  <label className="wide-field">Excerpt / meta description <small>{form.metaDescription.length}/160 characters</small><textarea maxLength="160" value={form.metaDescription || form.excerpt} onChange={(e) => { update("metaDescription", e.target.value); update("excerpt", e.target.value); }} placeholder="Write a clear English summary for readers and search engines" required /></label>
                  <label>URL / permalink<input value={form.slug || generatedSlug} onChange={(e) => update("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))} placeholder="your-blog-url" required /></label>
                  <label>Focus keywords<input value={form.keywords} onChange={(e) => update("keywords", e.target.value)} placeholder="acidity, reflux, digestive health" /></label>
                </div>
              </div>
              <div className="blog-form-section">
                <div className="blog-form-heading"><span>2</span><h2>Category</h2></div>
                <div className="blog-form-grid three-fields">
                  <label>Main category<select value={form.category} onChange={(e) => update("category", e.target.value)} required>{blogCategories.map((category) => <option value={category} key={category}>{category}</option>)}</select></label>
                  <label>Content type<select defaultValue="English blog"><option>English blog</option><option>Patient education</option><option>Clinic update</option></select></label>
                  <label>Author<input value="Dr. Prachi Daga" readOnly /></label>
                </div>
              </div>
              <div className="blog-form-section">
                <div className="blog-form-heading"><span>3</span><h2>Publish</h2></div>
                <div className="blog-form-grid three-fields">
                  <label>Status<select value={form.status} onChange={(e) => update("status", e.target.value)}><option value="published">Published</option><option value="draft">Draft</option></select></label>
                  <label>Publish date<input type="date" defaultValue={new Date().toISOString().slice(0, 10)} /></label>
                  <label>Visibility<select defaultValue="Public"><option>Public</option><option>Private</option></select></label>
                </div>
              </div>
              <div className="blog-form-section">
                <div className="blog-form-heading"><span>4</span><h2>Featured image</h2></div>
                <div className="blog-image-upload-row">
                  <label className="file-upload-label">Choose image file<input type="file" accept="image/png,image/jpeg,image/webp" onChange={onFeatureImageSelected} /></label>
                  <label>Image alt text<input value={form.imageAlt} onChange={(e) => update("imageAlt", e.target.value)} placeholder="Describe the featured image" /></label>
                  {form.image && <img className="blog-upload-preview" src={form.image} alt={form.imageAlt || "Featured preview"} />}
                </div>
              </div>
              <div className="blog-form-section blog-editor-section">
                <div className="blog-form-heading"><span>5</span><h2>Write your English blog</h2></div>
                <RichEditor value={form.content} onChange={(value) => update("content", value)} />
              </div>
              <div className="blog-form-actions"><button type="button" className="button secondary" onClick={addNew}>Clear form</button><button className="button primary" type="submit">{editing ? "Update blog post" : "Publish blog post →"}</button></div>
            </form>
            <form className="post-editor legacy-post-editor" onSubmit={submit}>
              <div className="editor-main">
                <input
                  className="post-title-input"
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder="Enter title here"
                  required
                />
                <div className="permalink-row">
                  <span>Permalink:</span>
                  <code>/blog/{permalink}</code>
                  <button
                    type="button"
                    onClick={() =>
                      navigator.clipboard?.writeText(
                        `${window.location.origin}/blog/${permalink}`,
                      )
                    }
                  >
                    Copy link
                  </button>
                </div>
                <div className="media-row">
                  <button
                    type="button"
                    className="media-button"
                    onClick={() =>
                      document
                        .querySelector(".rich-editor-shell input[type=file]")
                        ?.click()
                    }
                  >
                    ▧ Add Media
                  </button>
                  <span>Write, format and add images to your post.</span>
                </div>
                <RichEditor
                  value={form.content}
                  onChange={(value) => update("content", value)}
                />
              </div>
              <aside className="editor-sidebar">
                <div className="sidebar-card">
                  <h3>{editing ? "Edit post" : "Publish"}</h3>
                  <div className="publish-actions">
                    <button className="button primary" type="submit">
                      {editing ? "Update post" : "Publish"}
                    </button>
                    {editing && (
                      <button
                        type="button"
                        className="button secondary"
                        onClick={addNew}
                      >
                        New post
                      </button>
                    )}
                  </div>
                  <label>
                    Status
                    <select
                      value={form.status}
                      onChange={(e) => update("status", e.target.value)}
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </label>
                </div>
                <div className="sidebar-card">
                  <h3>Post details</h3>
                  <label>
                    Category
                    <select
                      value={form.category}
                      onChange={(e) => update("category", e.target.value)}
                      required
                    >
                      <option value="" disabled>Select a category</option>
                      {form.category && !blogCategories.includes(form.category) && (
                        <option value={form.category}>{form.category}</option>
                      )}
                      {blogCategories.map((category) => (
                        <option value={category} key={category}>{category}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    URL / Permalink
                    <input
                      value={form.slug || generatedSlug}
                      onChange={(e) =>
                        update(
                          "slug",
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9-]+/g, "-"),
                        )
                      }
                      placeholder="your-post-url"
                      required
                    />
                  </label>
                  <label>
                    Excerpt
                    <textarea
                      value={form.excerpt}
                      onChange={(e) => update("excerpt", e.target.value)}
                      placeholder="Short summary shown on the blog"
                      required
                    />
                  </label>
                </div>
                <div className="sidebar-card media-card">
                  <h3>Featured image</h3>
                  <input
                    ref={featureImageInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={onFeatureImageSelected}
                  />
                  <button
                    type="button"
                    className="upload-image-button"
                    onClick={() => featureImageInputRef.current?.click()}
                  >
                    Upload image from files
                  </button>
                  <span className="upload-help">PNG, JPG or WEBP · choose a local image</span>
                  <label>
                    Image URL
                    <input
                      value={form.image}
                      onChange={(e) => update("image", e.target.value)}
                      placeholder="https://example.com/image.jpg"
                    />
                  </label>
                  <label>
                    Alt text
                    <input
                      value={form.imageAlt}
                      onChange={(e) => update("imageAlt", e.target.value)}
                      placeholder="Describe the image for accessibility"
                    />
                  </label>
                  {form.image && (
                    <img
                      className="feature-preview"
                      src={form.image}
                      alt={form.imageAlt || "Preview"}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                </div>
                <div className="sidebar-card seo-card">
                  <h3>SEO settings</h3>
                  <label>
                    Meta title{" "}
                    <span className="field-hint">
                      {form.metaTitle.length}/60
                    </span>
                    <input
                      maxLength="60"
                      value={form.metaTitle}
                      onChange={(e) => update("metaTitle", e.target.value)}
                      placeholder="SEO title for Google"
                    />
                  </label>
                  <p
                    className={`seo-meter ${seoLength(form.metaTitle, 30, 60) ? "good" : ""}`}
                  >
                    {seoLength(form.metaTitle, 30, 60)
                      ? "Good length"
                      : "Aim for 30–60 characters"}
                  </p>
                  <label>
                    Meta description{" "}
                    <span className="field-hint">
                      {form.metaDescription.length}/160
                    </span>
                    <textarea
                      maxLength="160"
                      value={form.metaDescription}
                      onChange={(e) =>
                        update("metaDescription", e.target.value)
                      }
                      placeholder="150–160 character description"
                    />
                  </label>
                  <p
                    className={`seo-meter ${seoLength(form.metaDescription, 120, 160) ? "good" : ""}`}
                  >
                    {seoLength(form.metaDescription, 120, 160)
                      ? "Good length"
                      : "Aim for 120–160 characters"}
                  </p>
                  <label>
                    Keywords
                    <input
                      value={form.keywords}
                      onChange={(e) => update("keywords", e.target.value)}
                      placeholder="health, wellness, clinic"
                    />
                  </label>
                  <div className="seo-checklist">
                    <span className={form.metaTitle ? "done" : ""}>
                      ✓ Meta title
                    </span>
                    <span className={form.metaDescription ? "done" : ""}>
                      ✓ Meta description
                    </span>
                    <span className={form.keywords ? "done" : ""}>
                      ✓ Keywords
                    </span>
                    <span className={form.slug ? "done" : ""}>✓ URL</span>
                    <span className={form.image && form.imageAlt ? "done" : ""}>
                      ✓ Image + alt text
                    </span>
                  </div>
                </div>
              </aside>
            </form>
            <section className="published-panel">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">Content library</div>
                  <h2>
                    {activeView === "trash"
                      ? "Trash"
                      : activeView === "draft"
                      ? "Drafts"
                      : activeView === "published"
                        ? "Published posts"
                        : "Your posts"}
                  </h2>
                </div>
                <span className="post-count">{visiblePosts.length} posts</span>
              </div>
              <div className="post-list">
                {visiblePosts.length ? (
                  visiblePosts.map((post) => (
                    <div className="post-row" key={post._id}>
                      <div>
                        <h3>{post.title}</h3>
                        <p>
                          {post.category} · {statusOf(post)} · /blog/{post.slug}
                        </p>
                      </div>
                      <div className="row-actions">
                        <button
                          className="link-button"
                          type="button"
                          onClick={() => edit(post)}
                        >
                          Edit
                        </button>
                        {activeView === "trash" ? (
                          <button className="link-button restore" type="button" onClick={() => restoreFromTrash(post)}>Restore</button>
                        ) : (
                          <>
                        {statusOf(post) !== "draft" && (
                          <button
                            className="link-button danger"
                            type="button"
                            onClick={() => moveToDraft(post)}
                          >
                            Move to draft
                          </button>
                        )}
                        <button className="link-button danger" type="button" onClick={() => moveToTrash(post)}>Move to Trash</button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="empty-state">No posts in this view yet.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    api
      .me()
      .then((data) => setUser(data.user))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  const logout = async () => {
    await api.logout().catch(() => {});
    setUser(null);
  };
  if (!ready) return <div className="loading">Loading…</div>;
  return (
    <Layout user={user} onLogout={logout}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/dashboard" />
            ) : (
              <Auth mode="login" onAuth={setUser} />
            )
          }
        />
        <Route
          path="/signup"
          element={
            user ? (
              <Navigate to="/dashboard" />
            ) : (
              <Auth mode="signup" onAuth={setUser} />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            user ? <DashboardWithTrash user={user} /> : <Navigate to="/login" />
          }
        />
      </Routes>
    </Layout>
  );
}
function RecycleBinPanel() {
  const [posts, setPosts] = useState([]);
  const [message, setMessage] = useState("");
  const load = () =>
    api
      .managePosts()
      .then((data) => setPosts(data.posts || []))
      .catch(() => {});
  useEffect(() => {
    load();
  }, []);
  const moveToBin = async (post) => {
    if (!window.confirm(`Move “${post.title}” to Recycle Bin?`)) return;
    await api.deletePost(post._id);
    setMessage("Post moved to Recycle Bin.");
    load();
  };
  const restore = async (post) => {
    await api.restorePost(post._id);
    setMessage("Post restored successfully.");
    load();
  };
  const deleted = posts.filter((post) => post.deletedAt);
  const active = posts.filter((post) => !post.deletedAt);
  return (
    <section className="recycle-panel">
      <div className="container">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Post management</div>
            <h2>Recycle Bin</h2>
          </div>
          <span className="post-count">{deleted.length} deleted</span>
        </div>
        <p className="recycle-help">
          Deleted posts stay here until you restore them. Active posts can be
          moved here safely.
        </p>
        {message && <p className="success editor-message">{message}</p>}
        <div className="post-list">
          {active.map((post) => (
            <div className="post-row" key={`active-${post._id}`}>
              <div>
                <h3>{post.title}</h3>
                <p>
                  {post.category} · {post.status || "published"}
                </p>
              </div>
              <button
                className="link-button danger"
                type="button"
                onClick={() => moveToBin(post)}
              >
                Move to bin
              </button>
            </div>
          ))}
          {deleted.map((post) => (
            <div className="post-row recycle-row" key={`deleted-${post._id}`}>
              <div>
                <h3>{post.title}</h3>
                <p>{post.category} · deleted</p>
              </div>
              <button
                className="link-button restore"
                type="button"
                onClick={() => restore(post)}
              >
                Restore
              </button>
            </div>
          ))}
          {!posts.length && <p className="empty-state">No posts available.</p>}
        </div>
      </div>
    </section>
  );
}
function DashboardWithTrash({ user }) {
  return <Dashboard user={user} />;
}

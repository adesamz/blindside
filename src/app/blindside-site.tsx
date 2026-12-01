"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

/* ---------- Types ---------- */

type Currency = "NGN" | "USD" | "GBP";
type DonationKind = "individual" | "corporate" | "grants" | "inkind";
type CookieChoice = "accepted" | "essential-only" | "closed";

interface Stat {
  value: string;
  title: string;
  text: string;
}

interface DetailRow {
  label: string;
  value: string;
}

interface PlannedPlace {
  place: string;
  status: string;
}

interface Update {
  alt: string;
  meta: string;
  title: string;
  text: string;
}

interface DonationTab {
  kind: DonationKind;
  title: string;
  text: string;
  heading: string;
}

interface Partner {
  who: string;
  how: string;
}

interface MovementItem {
  symbol: string;
  title: string;
  text: string;
}

interface NextStep {
  title: string;
  text: string;
  cta: string;
  href: string;
  light: boolean;
}

interface SelectField {
  id: string;
  label: string;
  placeholder: string;
  options: string[];
}

export interface ScreeningRequest {
  fullName: string;
  organisation: string;
  email: string;
  phone: string;
  country: string;
  state?: string;
  city: string;
  screeningType: string;
  audience: string;
  date?: string;
  venue: string;
  support?: "Yes" | "No" | "Unsure";
  additional?: string;
}

/* ---------- Content ---------- */

const POSTER = "/assets/blindside-poster.jpg";
const MAP = "/assets/nigeria-map.png";
const COOKIE_KEY = "blindside-cookie-choice";

const CURRENCY_SYMBOLS: Record<Currency, string> = { NGN: "₦", USD: "$", GBP: "£" };
const AMOUNTS: number[] = [10000, 25000, 50000, 100000, 200000];

const STATS: Stat[] = [
  { value: "7+", title: "Screenings held", text: "Private and community screenings in Nigeria and the United Kingdom." },
  { value: "10k", title: "People reached through screenings and media", text: "Approximate. Includes screenings, publications, radio and television collaborations." },
  { value: "4", title: "Cities reached in Nigeria", text: "Abuja · Jos · Lagos · Ibadan" },
  { value: "50+", title: "Organisations engaged", text: "Organisations engaged or reached through screenings and outreach." },
];

const FILM_DETAILS: DetailRow[] = [
  { label: "Genre", value: "Psychological drama" },
  { label: "Runtime", value: "125 minutes" },
  { label: "Status", value: "In private screenings. Not yet publicly released." },
  { label: "Starring", value: "Segun Arinze, Tomi Ojo, Eyin(n)a Nwigwe, Bankole Olamilekan, Cheque" },
  { label: "Director", value: "Surulere Boy" },
  { label: "Production", value: "Emi Akin Production. Produced by Chiamaka Ibochu and Ike Kelechi." },
];

const MAP_MARKERS: string[] = ["Lagos", "Ibadan", "Abuja", "Jos"];

const PLANNED: PlannedPlace[] = [
  { place: "Manchester, United Kingdom", status: "First screening" },
  { place: "Ghana", status: "Planned" },
  { place: "Benin", status: "Planned" },
  { place: "Senegal", status: "Planned" },
  { place: "Uganda", status: "Planned" },
];

const UPDATES: Update[] = [
  { alt: "Blindside screening in Manchester", meta: "Screening · Manchester, UK · 20th June, 2026", title: "Where it began: the first official screening", text: "Blindside held its first official screening in Manchester, United Kingdom." },
  { alt: "Blindside community screening", meta: "Screening · Tarkwa Bay Island, Lagos · 20th March, 2026", title: "An island community screening", text: "The film travelled to Tarkwa Bay Island for a community screening and conversations." },
  { alt: "Blindside media conversation", meta: "Media · 10th January, 2026", title: "On air: radio and television conversations", text: "Blindside’s message has travelled beyond screenings through publications, radio and television collaborations." },
];

const DONATION_TABS: DonationTab[] = [
  { kind: "individual", title: "Individual donation", text: "A one-time contribution online.", heading: "Make a one-time contribution" },
  { kind: "corporate", title: "Corporate sponsorship", text: "Sponsor screenings or awareness work.", heading: "Corporate sponsorship enquiry" },
  { kind: "grants", title: "Grants and institutional funding", text: "For foundations and international organisations.", heading: "Grants and institutional funding" },
  { kind: "inkind", title: "In-kind support", text: "Venues, equipment, transport, media, services.", heading: "Offer in-kind support" },
];

const PARTNERS: Partner[] = [
  { who: "Fintech & digital payments", how: "Digital safety awareness" },
  { who: "Banks & financial institutions", how: "Customer protection" },
  { who: "Foundations & international organisations", how: "Grants & programmes" },
  { who: "Schools, universities & communities", how: "Screenings & workshops" },
  { who: "Media houses", how: "Reach & amplification" },
];

const MOVEMENT: MovementItem[] = [
  { symbol: "◎", title: "Understand the psychology", text: "The emotional, behavioural and psychological tactics that make anyone vulnerable to a scam." },
  { symbol: "◇", title: "Recognise and prevent", text: "Spot the warning signs, question what feels off, and make safer decisions before it is too late." },
  { symbol: "▤", title: "Change the conversation", text: "Challenge stereotypes, humanise victims’ experiences, and open better-informed discussions about fraud." },
];

const NEXT_STEPS: NextStep[] = [
  { title: "Private and community screenings", text: "We continue to organise private screenings and want to bring the film to more communities, organisations and institutions.", cta: "Request a screening", href: "#request", light: true },
  { title: "Film festival submissions", text: "We are exploring opportunities to submit Blindside to international festivals and reach wider audiences.", cta: "Festival and industry enquiries", href: "mailto:hello@blindside.movie?subject=Festival%20and%20industry%20enquiry", light: true },
  { title: "Distribution and streaming", text: "We intend to explore acquisition and distribution with streaming platforms and other relevant distributors.", cta: "Distribution enquiries", href: "mailto:hello@blindside.movie?subject=Distribution%20enquiry", light: true },
  { title: "Funding and strategic partnerships", text: "We are seeking financial and institutional support from fintech and technology companies, foundations, international organisations, corporate sponsors and individual donors to expand screenings and awareness work.", cta: "Partner with us", href: "#partners", light: false },
];

const COUNTRY_FIELD: SelectField = {
  id: "country",
  label: "Country",
  placeholder: "Select a country",
  options: ["Nigeria", "Ghana", "United Kingdom", "Benin", "Other"],
};

const SCREENING_TYPE_FIELD: SelectField = {
  id: "screeningType",
  label: "Type of screening",
  placeholder: "Select a type",
  options: ["Community screening", "School / university", "Corporate screening", "Private screening", "Other"],
};

const AUDIENCE_FIELD: SelectField = {
  id: "audience",
  label: "Estimated audience size",
  placeholder: "Select a range",
  options: ["Under 50", "50–100", "101–250", "251–500", "500+"],
};

const VENUE_FIELD: SelectField = {
  id: "venue",
  label: "Venue availability",
  placeholder: "Select an option",
  options: ["Venue available", "Venue needed", "Not sure yet"],
};

const SUPPORT_OPTIONS = ["Yes", "No", "Unsure"] as const;

/* ---------- Helpers ---------- */

const formatAmount = (currency: Currency, amount: number): string =>
  CURRENCY_SYMBOLS[currency] + amount.toLocaleString("en-US");

function readCookieChoice(): CookieChoice | null {
  try {
    return localStorage.getItem(COOKIE_KEY) as CookieChoice | null;
  } catch {
    return null;
  }
}

function writeCookieChoice(choice: CookieChoice): void {
  try {
    localStorage.setItem(COOKIE_KEY, choice);
  } catch {
    /* storage unavailable — the banner still closes for this visit */
  }
}

function SelectInput({ field }: { field: SelectField }) {
  return (
    <div className="field">
      <label htmlFor={field.id}>{field.label}</label>
      <select id={field.id} name={field.id} required defaultValue="">
        <option value="">{field.placeholder}</option>
        {field.options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}

/* ---------- Page ---------- */

export default function BlindsideSite() {
  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = (message: string): void => {
    setToastMessage(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(null), 3500);
  };

  // Cookie banner — hidden until we know whether a choice is stored, so it never flashes.
  const [showCookies, setShowCookies] = useState<boolean>(false);

  // Footer year — set on the client.
  const [year, setYear] = useState<number | null>(null);

  // Images
  const [heroImageOk, setHeroImageOk] = useState<boolean>(true);
  const [posterImageOk, setPosterImageOk] = useState<boolean>(true);
  const [mapImageOk, setMapImageOk] = useState<boolean>(true);

  // Donations — selection works, but payment must be connected to a real provider.
  const [donationKind, setDonationKind] = useState<DonationKind>("individual");
  const [currency, setCurrency] = useState<Currency>("NGN");
  const [selectedAmount, setSelectedAmount] = useState<number>(10000);
  const [activeAmount, setActiveAmount] = useState<number | null>(10000);
  const [customAmount, setCustomAmount] = useState<string>("");

  useEffect(() => {
    setShowCookies(readCookieChoice() === null);
    setYear(new Date().getFullYear());
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const saveCookieChoice = (choice: CookieChoice): void => {
    writeCookieChoice(choice);
    setShowCookies(false);
  };

  const chooseAmount = (amount: number): void => {
    setActiveAmount(amount);
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const changeCustomAmount = (value: string): void => {
    setCustomAmount(value);
    setActiveAmount(null);
    setSelectedAmount(Number(value || 0));
  };

  const chooseCurrency = (next: Currency): void => {
    setCurrency(next);
    setCustomAmount("");
    setSelectedAmount(0);
  };

  const handleDonate = (): void => {
    const amount = Number(customAmount || selectedAmount);
    if (!amount || amount < 1) {
      toast("Please enter or select a contribution amount.");
      return;
    }
    toast("Payment is not connected yet. Add your payment gateway to accept contributions.");
  };

  // Frontend validation and demo confirmation. Connect this to a backend endpoint to store requests.
  const handleScreeningSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const payload = Object.fromEntries(new FormData(form).entries()) as unknown as ScreeningRequest;
    console.log("Blindside screening request:", payload);
    toast("Your request is valid. Connect the form to a backend to submit it to the Blindside team.");
    form.reset();
  };

  const activeTab = DONATION_TABS.find((tab) => tab.kind === donationKind) ?? DONATION_TABS[0];

  return (
    <>
      <header className="site-header">
        <nav aria-label="Main navigation" className="nav container">
          <div className="nav-links">
            <a href="#film">Explore The Film</a>
            <a href="#reach">Our Reach</a>
          </div>
          <a className="nav-logo" href="#home">BLINDSIDE</a>
          <div className="nav-actions">
            <a href="#donate">Support Us</a>
            <a className="btn btn-light" href="#request">Request a screening</a>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          {heroImageOk && (
            <>
              {/* Soft blurred copy fills the space around the full poster */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" aria-hidden="true" className="hero-backdrop" src={POSTER} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="Blindside film poster featuring the principal cast"
                className="hero-image"
                src={POSTER}
                onError={() => setHeroImageOk(false)}
              />
            </>
          )}
          <button
            className="play-trailer"
            onClick={() => toast("Add the official trailer video URL to enable trailer playback.")}
          >
            <span className="play-dot">▶</span>Play Trailer
          </button>
          <div className="container hero-content">
            <div>
              <span className="hero-kicker">In private screenings · Not yet publicly released</span>
              <h1>
                Fraud is more than a crime. It’s a <span>human story.</span>
              </h1>
              <div className="hero-actions">
                <a className="btn btn-light" href="#request">Request a screening</a>
                <a className="btn btn-gold" href="#film">
                  Explore the film <span>→</span>
                </a>
              </div>
            </div>
            <div className="hero-side">
              <p>
                Blindside is a 125-minute Nigerian psychological drama exploring fraud, trust, and the psychology of
                deception. Beyond the screen, it is building an awareness movement focused on education, prevention,
                and changing how we understand fraud.
              </p>
            </div>
          </div>
        </section>

        <section className="stats" id="impact">
          <div className="container">
            <div className="stats-top">
              <div>
                <span className="eyebrow">Our impact</span>
                <h2 className="section-title">Small rooms. Real conversations.</h2>
              </div>
              <span className="eyebrow">Figures as of October 2026</span>
            </div>
            <div className="stats-grid">
              {STATS.map((stat) => (
                <div className="stat" key={stat.title}>
                  <strong>{stat.value}</strong>
                  <h3>{stat.title}</h3>
                  <p>{stat.text}</p>
                </div>
              ))}
            </div>
            {posterImageOk && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt="Blindside official film poster"
                className="poster-wide"
                src={POSTER}
                onError={() => setPosterImageOk(false)}
              />
            )}
            <div className="film-details" id="film">
              <dl className="detail-list">
                {FILM_DETAILS.map((row) => (
                  <div className="detail-row" key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="film-description">
                <p>
                  Blindside is a psychological drama about the moment a person decides to believe. It looks at the
                  emotional and behavioural tactics scammers rely on, and the circumstances that leave ordinary people
                  exposed to them.
                </p>
                <p>
                  Through the stories of three individuals who fall victim to scams, the film opens up conversations
                  about fraud, vulnerability, and the human experiences behind deception. It is made to prompt
                  reflection rather than offer easy answers.
                </p>
                <a className="btn" href="#request">
                  Request a screening <span>→</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="reach">
          <div className="container reach-grid">
            <div>
              <span className="eyebrow">Our reach</span>
              <h2 className="section-title">From local communities to global conversations.</h2>
              <p className="lead">
                Through the stories of three individuals who fall victim to scams, the film opens up conversations
                about fraud, vulnerability, and the human experiences behind deception. It is made to prompt reflection
                rather than offer easy answers.
              </p>
              <div className="map-card">
                {mapImageOk && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt="Map of Nigeria showing screening locations"
                      src={MAP}
                      onError={() => setMapImageOk(false)}
                    />
                    <div className="map-fallback">
                      <strong>NIGERIA SCREENING LOCATIONS</strong>
                      <div className="map-markers">
                        {MAP_MARKERS.map((city) => (
                          <span key={city}>● {city}</span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="reach-copy">
              <div className="lagos-card">
                <span className="eyebrow">2 screenings held</span>
                <h3>Lagos</h3>
                <p>
                  – Tarkwa Bay Island
                  <br />– Lekki
                </p>
              </div>
              <span className="eyebrow">Beyond Nigeria</span>
              <ul className="planned-list">
                {PLANNED.map((item) => (
                  <li key={item.place}>
                    <strong>{item.place}</strong>
                    <small>{item.status}</small>
                  </li>
                ))}
              </ul>
              <p>
                Where next? More communities across Nigeria’s six geopolitical zones, then West Africa, the rest of the
                continent and international audiences. Planned destinations are intentions, not confirmed screenings.
              </p>
            </div>
          </div>
        </section>

        <section className="section updates" id="updates">
          <div className="container">
            <div className="updates-head">
              <div>
                <span className="eyebrow">News &amp; stories</span>
                <h2 className="section-title">Screening highlights.</h2>
              </div>
              <a className="eyebrow" href="#request">All updates ↗</a>
            </div>
            <div className="updates-grid">
              {UPDATES.map((update) => (
                <article className="update-card" key={update.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={update.alt} src={POSTER} />
                  <span className="eyebrow">{update.meta}</span>
                  <h3>{update.title}</h3>
                  <p>{update.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="donate" id="donate">
          <div className="container donate-grid">
            <div>
              <span className="eyebrow">Support the movement</span>
              <h2 className="section-title">Help take the conversation further.</h2>
              <p className="lead">
                Your support helps Blindside bring its message to more people through screenings, awareness activities
                and collaborations.
              </p>
              <div className="donate-tabs">
                {DONATION_TABS.map((tab) => (
                  <button
                    key={tab.kind}
                    className={`donate-tab${tab.kind === donationKind ? " active" : ""}`}
                    onClick={() => setDonationKind(tab.kind)}
                  >
                    <strong>{tab.title}</strong>
                    {tab.text}
                  </button>
                ))}
              </div>
            </div>
            <div className="donate-panel">
              <div>
                <h3>{activeTab.heading}</h3>
              </div>
              <div className="currency">
                {(Object.keys(CURRENCY_SYMBOLS) as Currency[]).map((code) => (
                  <button
                    key={code}
                    className={code === currency ? "active" : undefined}
                    onClick={() => chooseCurrency(code)}
                  >
                    {code} {CURRENCY_SYMBOLS[code]}
                  </button>
                ))}
              </div>
              <div className="amounts">
                {AMOUNTS.map((amount) => (
                  <button
                    key={amount}
                    className={`amount${amount === activeAmount ? " active" : ""}`}
                    onClick={() => chooseAmount(amount)}
                  >
                    {formatAmount(currency, amount)}
                  </button>
                ))}
              </div>
              <div className="field">
                <label htmlFor="customAmount">Or enter another amount</label>
                <input
                  id="customAmount"
                  min={1}
                  placeholder={`${CURRENCY_SYMBOLS[currency]} Enter amount`}
                  type="number"
                  value={customAmount}
                  onChange={(event) => changeCustomAmount(event.target.value)}
                />
              </div>
              <div className="donate-submit">
                <button className="btn" onClick={handleDonate}>
                  Continue to secure payment <span>→</span>
                </button>
              </div>
              <p className="support-note">
                Payment processing is not connected yet. Connect your approved payment provider (for example, Paystack)
                before accepting live contributions.
              </p>
            </div>
          </div>
        </section>

        <section className="section request" id="request">
          <div className="container request-grid">
            <div>
              <span className="eyebrow">Bring Blindside to your community</span>
              <h2 className="section-title">Bring Blindside to your community.</h2>
              <p className="lead">
                Interested in hosting a screening? Tell us about your community, organisation or audience. The Blindside
                team will review your request and follow up to discuss next steps.
              </p>
            </div>
            <form className="request-form" onSubmit={handleScreeningSubmit}>
              <div className="field">
                <label htmlFor="fullName">Full name</label>
                <input id="fullName" name="fullName" placeholder="Enter full name" required />
              </div>
              <div className="field">
                <label htmlFor="organisation">Organisation or community</label>
                <input id="organisation" name="organisation" placeholder="Enter organisation / community name" required />
              </div>
              <div className="field">
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" placeholder="name@example.com" required type="email" />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone number</label>
                <input id="phone" name="phone" placeholder="+234" required type="tel" />
              </div>
              <SelectInput field={COUNTRY_FIELD} />
              <div className="field">
                <label htmlFor="state">State or region (optional)</label>
                <input id="state" name="state" placeholder="Select a state" />
              </div>
              <div className="field">
                <label htmlFor="city">City</label>
                <input id="city" name="city" placeholder="Enter city" required />
              </div>
              <SelectInput field={SCREENING_TYPE_FIELD} />
              <SelectInput field={AUDIENCE_FIELD} />
              <div className="field">
                <label htmlFor="date">Preferred date (optional)</label>
                <input id="date" name="date" type="date" />
              </div>
              <SelectInput field={VENUE_FIELD} />
              <div className="field">
                <label>Will you need funding or logistical support?</label>
                <div className="radio-line">
                  {SUPPORT_OPTIONS.map((option) => (
                    <label key={option}>
                      <input name="support" type="radio" value={option} /> {option}
                    </label>
                  ))}
                </div>
              </div>
              <div className="field full">
                <label htmlFor="additional">Additional information (optional)</label>
                <textarea id="additional" name="additional" placeholder="Who is the audience? Anything we should know?" />
              </div>
              <div className="request-bottom">
                <p>All fields are required unless marked optional. We use your details only to respond to this request.</p>
                <button className="btn" type="submit">
                  Send request <span>→</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="partners" id="partners">
          <div className="container partners-grid">
            <div>
              <span className="eyebrow">Partnerships</span>
              <h2>Let’s work together to expand awareness.</h2>
              <p>
                We’re building a network of organisations committed to fraud awareness and prevention. Confirmed
                partners will be listed here.
              </p>
              <a className="btn" href="mailto:hello@blindside.movie?subject=Blindside%20partnership">
                Explore partnership
              </a>
            </div>
            <div>
              <table className="partner-table">
                <thead>
                  <tr>
                    <th>Who we’d like to work with</th>
                    <th>How we can work together</th>
                  </tr>
                </thead>
                <tbody>
                  {PARTNERS.map((partner) => (
                    <tr key={partner.who}>
                      <td>{partner.who}</td>
                      <td>{partner.how}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="movement">
          <div className="container">
            <div className="movement-head">
              <span className="eyebrow">Beyond the screen</span>
              <h2 className="section-title">Beyond the screen, a movement.</h2>
              <p>
                Blindside uses film and storytelling to help people understand how scams work, recognise manipulation,
                and make safer decisions.
              </p>
            </div>
            <div className="movement-grid">
              {MOVEMENT.map((item) => (
                <article className="movement-item" key={item.title}>
                  <div className="symbol">{item.symbol}</div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <span className="eyebrow">The road ahead</span>
            <h2 className="section-title" style={{ marginBottom: 35 }}>
              What we’re doing now,
              <br />
              and what comes next.
            </h2>
            <div className="next-list">
              {NEXT_STEPS.map((step) => (
                <div className="next-row" key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <a className={step.light ? "btn btn-light" : "btn"} href={step.href}>
                    {step.cta}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="container">
          <div className="footer-main">
            <div>
              <h2>
                Awareness should
                <br />
                not end when the
                <br />
                <span>credits roll.</span>
              </h2>
              <div className="footer-logo">BLINDSIDE</div>
              <p>
                A Nigerian film and fraud awareness movement using storytelling to help people recognise and protect
                themselves from deception.
              </p>
              <a href="mailto:hello@blindside.movie" style={{ fontSize: 10 }}>
                hello@blindside.movie
              </a>
            </div>
            <div className="footer-col">
              <h4>ENGAGE</h4>
              <a href="#request">Screening requests</a>
              <a href="#partners">Partnerships &amp; sponsorship</a>
              <a href="#donate">Funding &amp; grants</a>
              <a href="#donate">Festivals &amp; distribution</a>
            </div>
            <div className="footer-col">
              <h4>FOLLOW</h4>
              <a href="#">Instagram</a>
              <a href="#">X (Twitter)</a>
              <a href="#">YouTube</a>
              <a href="#">TikTok</a>
            </div>
            <div className="footer-col">
              <h4>LEGAL</h4>
              <a href="#">Privacy policy</a>
              <a href="#">Terms of use</a>
              <a href="#">Contribution terms</a>
            </div>
          </div>
          <div className="copyright">© {year} BLINDSIDE. All rights reserved.</div>
        </div>
      </footer>

      <button
        aria-label="Back to top"
        className="back-top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        ↑
      </button>

      <div className="toast" role="status" style={{ display: toastMessage ? "block" : "none" }}>
        {toastMessage}
      </div>

      {showCookies && (
        <div className="cookie">
          <span>
            This website uses cookies, pixel tags, and local storage for performance, personalization, and marketing
            purposes. Only essential cookies are turned on by default. <a href="#">Cookie settings</a>
          </span>
          <div className="cookie-actions">
            <button onClick={() => saveCookieChoice("essential-only")}>Do not allow cookies</button>
            <button className="accept" onClick={() => saveCookieChoice("accepted")}>
              Allow all cookies
            </button>
            <button aria-label="Close cookie notice" onClick={() => saveCookieChoice("closed")}>
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}

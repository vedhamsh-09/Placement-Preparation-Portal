import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { ArrowDown, ArrowRight, ArrowUpRight, Command, Fingerprint, Orbit, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

function BrandMark({ small = false }: { small?: boolean }) {
  return <span className={`brand-mark ${small ? "brand-mark-small" : ""}`} aria-hidden="true"><i /><i /><i /><b /></span>;
}

export default function Home() {
  const auth = trpc.auth.me.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const [, setLocation] = useLocation();
  useEffect(() => { if (auth.data) setLocation("/dashboard"); }, [auth.data, setLocation]);

  const login = () => {
    try { startLogin(); }
    catch { window.alert("Manus sign-in is not configured for this preview yet."); }
  };

  return (
    <main className="landing-page">
      <div className="landing-grain" />
      <header className="landing-nav">
        <a className="brand-lockup" href="/" aria-label="Pathway home"><BrandMark /><span>PATHWAY<span className="brand-dot">.</span></span></a>
        <nav className="landing-nav-links" aria-label="Main navigation">
          <a href="#method">The method</a><a href="#paths">Career paths</a><a href="#promise">Built for momentum</a>
        </nav>
        <Button className="nav-signin" onClick={login} disabled={auth.isLoading}>Sign in <ArrowUpRight size={15} /></Button>
      </header>

      <section className="landing-hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-pip" /> A sharper way to prepare</div>
          <h1>Your next offer<br />starts <span>with today.</span></h1>
          <p className="hero-description">One focused workspace to build the skills, confidence, and proof that move your career forward.</p>
          <div className="hero-actions">
            <Button className="button-primary" onClick={login}>Enter your workspace <ArrowRight size={17} /></Button>
            <a className="text-action" href="/careers">Explore career paths <ArrowUpRight size={15} /></a>
          </div>
          <div className="hero-proof"><span className="proof-shield"><Fingerprint size={15} /></span><span>Built around your work.<br /><strong>Never someone else’s stats.</strong></span></div>
        </div>
        <div className="hero-visual" aria-label="Illustration of a learning journey dashboard">
          <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
          <div className="visual-glow" />
          <div className="visual-card visual-card-top"><div className="micro-label">YOUR NEXT MILESTONE</div><strong>Build the foundations.</strong><span>One session at a time <ArrowUpRight size={13} /></span></div>
          <div className="visual-core"><BrandMark /><span>DAY BY DAY</span><strong>Closer.</strong></div>
          <div className="visual-card visual-card-bottom"><div className="mini-card-head"><span>Learning rhythm</span><span>ILLUSTRATION</span></div><div className="mini-bars"><i style={{ height: "28%" }} /><i style={{ height: "58%" }} /><i style={{ height: "42%" }} /><i style={{ height: "78%" }} /><i style={{ height: "54%" }} /><i className="bar-active" style={{ height: "92%" }} /><i style={{ height: "38%" }} /></div><div className="mini-days"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div><small className="illustration-label">Decorative preview · not student data</small></div>
          <div className="float-tag"><Sparkles size={14} /> Progress, made personal</div>
        </div>
        <div className="hero-index"><span>01 / 03</span><span>YOUR FUTURE, IN FOCUS</span></div>
      </section>

      <section id="method" className="landing-method">
        <div className="section-kicker">THE METHOD <span>01 — 03</span></div>
        <div className="method-heading"><h2>Preparation that<br /><em>adds up.</em></h2><p>Less noise. More direction. A clear place to practice, learn, and see the effort you put in.</p></div>
        <div className="method-cards" id="paths">
          <article className="method-card"><div className="method-card-icon"><Command size={18} /></div><span className="card-number">01</span><h3>Find your direction</h3><p>Explore practical career roadmaps and see what to learn next.</p><span className="card-line" /></article>
          <article className="method-card method-card-feature"><div className="method-card-icon"><Orbit size={18} /></div><span className="card-number">02</span><h3>Make practice count</h3><p>Build a steady rhythm across coding, aptitude, and interview fundamentals.</p><span className="card-line" /></article>
          <article className="method-card"><div className="method-card-icon"><Fingerprint size={18} /></div><span className="card-number">03</span><h3>See your own progress</h3><p>Your dashboard reflects the work you actually record—not made-up milestones.</p><span className="card-line" /></article>
        </div>
      </section>

      <section id="promise" className="landing-bottom">
        <div><div className="eyebrow"><span className="live-pip" /> YOUR PREPARATION, CONNECTED</div><h2>Build the signal<br />behind your next step.</h2><p>Start with a real student account. Your activity stays yours, and every metric grows from what you do.</p></div>
        <Button className="button-primary" onClick={login}>Start your journey <ArrowRight size={17} /></Button>
      </section>
      <footer className="landing-footer"><a className="brand-lockup" href="/"><BrandMark small /><span>PATHWAY<span className="brand-dot">.</span></span></a><span>FOCUSED WORK. REAL PROGRESS.</span><span>© {new Date().getFullYear()} PATHWAY</span></footer>
    </main>
  );
}

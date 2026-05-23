import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Users, Zap, MessageCircle, Star, MapPin, ArrowRight, Coffee, Dumbbell, Palette, Gamepad2, Mountain, Music, Sun, Moon } from 'lucide-react';
import GenZyncLogo from '../assets/GenZync-logo.png';
import { useTheme } from '../context/ThemeContext';

const Landing = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  if (user) return <Navigate to="/feed" replace />;

  const features = [
    { icon: <Zap size={22} />, title: 'POST ACTIVITIES', desc: 'Share what you want to do — from coffee to hiking to gaming nights.', bg: 'var(--cyber-lime)', color: '#000' },
    { icon: <Users size={22} />, title: 'FIND BUDDIES', desc: 'Browse activities near you and send join requests in one tap.', bg: 'var(--hot-pink)', color: '#fff' },
    { icon: <MessageCircle size={22} />, title: 'CHAT & PLAN', desc: 'Once matched, chat in real-time to coordinate the details.', bg: 'var(--deep-purple)', color: '#fff' },
    { icon: <Star size={22} />, title: 'BUILD TRUST', desc: 'Rate buddies after meetups. Build your reputation over time.', bg: 'var(--cyber-lime)', color: '#000' },
    { icon: <MapPin size={22} />, title: 'LOCAL FIRST', desc: 'Find people in your city. Real connections, real proximity.', bg: 'var(--deep-purple)', color: '#fff' },
    { icon: <ArrowRight size={22} />, title: 'JUST GO', desc: 'No overthinking. Post it, match it, do it. Life is short.', bg: 'var(--hot-pink)', color: '#fff' },
  ];

  const activities = [
    { icon: '☕', label: 'Coffee' }, { icon: '💪', label: 'Fitness' },
    { icon: '🎨', label: 'Art' }, { icon: '🎮', label: 'Gaming' },
    { icon: '🥾', label: 'Hiking' }, { icon: '🎵', label: 'Music' },
  ];

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', overflowX: 'hidden' }}>

      {/* ── Navbar ── */}
      <nav style={{ background: 'var(--surface)', borderBottom: '4px solid var(--stroke)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src={GenZyncLogo} alt="GenZync" style={{ width: 34, height: 34, objectFit: 'contain' }} />
            <span className="font-headline" style={{ fontSize: 18, color: 'var(--on-surface)' }}>GenZ<span style={{ color: 'var(--hot-pink-dark)' }}>ync</span></span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle dark mode">
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <Link to="/login" className="btn-secondary" style={{ padding: '6px 14px', fontSize: 12 }}>Log in</Link>
            <Link to="/register" className="btn-primary" style={{ padding: '6px 14px', fontSize: 12 }}>Sign up</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="dot-grid" style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '60px 20px', textAlign: 'center' }}>
        {/* Sticker decorations */}
        <div className="sticker" style={{ position: 'absolute', top: 60, left: 40, transform: 'rotate(-12deg)', display: 'none' }} id="sticker1">
          <Zap size={36} color="var(--hot-pink-dark)" fill="var(--hot-pink)" />
        </div>
        <div className="sticker" style={{ position: 'absolute', bottom: 80, right: 60, transform: 'rotate(10deg)', background: 'var(--cyber-lime)', display: 'none' }} id="sticker2">
          <Star size={36} color="#000" fill="#000" />
        </div>

        <div style={{ maxWidth: 800, position: 'relative', zIndex: 1 }}>
          {/* Live badge */}
          <div className="animate-fade-in-up" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--surface)', border: '2px solid var(--stroke)', boxShadow: 'var(--brutal-shadow)', borderRadius: 9999, padding: '6px 16px', marginBottom: 28 }}>
            <span style={{ width: 10, height: 10, background: '#22c55e', borderRadius: '50%', border: '2px solid #000', position: 'relative' }}>
              <span className="pulse-ring" style={{ position: 'absolute', inset: -3, borderRadius: '50%', border: '2px solid #22c55e' }} />
            </span>
            <span className="font-label-caps" style={{ color: 'var(--on-surface)' }}>Real people. Real activities. Real connections.</span>
          </div>

          <h1 className="font-display animate-fade-in-up-delay-1" style={{ fontSize: 'clamp(42px,8vw,88px)', lineHeight: 0.9, color: 'var(--on-surface)', marginBottom: 24, textTransform: 'uppercase' }}>
            NEVER DO{' '}
            <span style={{ background: 'var(--cyber-lime)', color: '#000', border: '3px solid var(--stroke)', padding: '0 8px', display: 'inline-block', transform: 'rotate(-1deg)' }}>THINGS</span>
            <br />
            <span style={{ background: 'var(--hot-pink)', color: '#fff', border: '3px solid var(--stroke)', padding: '0 8px', display: 'inline-block', transform: 'rotate(0.5deg)' }}>ALONE</span>{' '}AGAIN
          </h1>

          <p className="animate-fade-in-up-delay-2" style={{ fontSize: 18, color: 'var(--on-surface-muted)', maxWidth: 540, margin: '0 auto 36px', lineHeight: 1.6 }}>
            Post what you want to do. Find a buddy nearby. Chat, plan, and go do it together. Life's better with company.
          </p>

          <div className="animate-fade-in-up-delay-3" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginBottom: 48 }}>
            <Link to="/register" className="btn-primary" style={{ fontSize: 15, padding: '14px 32px' }}>
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary" style={{ fontSize: 15, padding: '14px 32px' }}>
              I have an account
            </Link>
          </div>

          {/* Stats */}
          <div className="animate-fade-in-up-delay-3 brutal-card" style={{ display: 'inline-flex', gap: 0, overflow: 'hidden' }}>
            {[{ val: '100+', label: 'Activities' }, { val: '50+', label: 'Cities' }, { val: '4.8⭐', label: 'Avg Rating' }].map((s, i) => (
              <div key={i} style={{ padding: '12px 28px', borderRight: i < 2 ? '2px solid var(--stroke)' : 'none', textAlign: 'center' }}>
                <p className="font-display" style={{ fontSize: 24, color: 'var(--on-surface)' }}>{s.val}</p>
                <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <style>{`@media(min-width:900px){#sticker1,#sticker2{display:block!important}}`}</style>
      </section>

      {/* ── Ticker ── */}
      <div style={{ background: '#000', borderTop: '3px solid var(--cyber-lime)', borderBottom: '3px solid var(--cyber-lime)', padding: '12px 0', overflow: 'hidden' }}>
        <div className="ticker-wrap">
          <div className="ticker-content">
            {['SKATE SESSION', 'GAMING MARATHON', 'COFFEE CRAWL', 'STREET ART TOUR', 'ROOFTOP YOGA', 'HIKING CLUB', 'OPEN MIC NIGHT', 'FOOD TOUR',
              'SKATE SESSION', 'GAMING MARATHON', 'COFFEE CRAWL', 'STREET ART TOUR', 'ROOFTOP YOGA', 'HIKING CLUB', 'OPEN MIC NIGHT', 'FOOD TOUR'
            ].map((item, i) => (
              <span key={i} className="font-headline" style={{ color: i % 4 === 0 ? 'var(--cyber-lime)' : '#fff', fontSize: 18, flexShrink: 0 }}>
                {item} <span style={{ color: 'var(--hot-pink)', margin: '0 12px' }}>✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Activity Categories ── */}
      <section style={{ padding: '80px 20px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 className="font-display" style={{ fontSize: 'clamp(30px,5vw,52px)', textTransform: 'uppercase', marginBottom: 8, color: 'var(--on-surface)' }}>
              FIND YOUR <span style={{ background: 'var(--cyber-lime)', color: '#000', border: '2px solid var(--stroke)', padding: '0 6px' }}>KIND</span> OF FUN
            </h2>
            <div style={{ height: 3, width: 80, background: 'var(--stroke)', margin: '16px auto 0' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12 }}>
            {activities.map((act, i) => (
              <div key={act.label} className="brutal-card"
                style={{ padding: 16, textAlign: 'center', cursor: 'pointer', transition: 'transform 0.08s, box-shadow 0.08s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translate(-3px,-3px)'; e.currentTarget.style.boxShadow = '7px 7px 0 0 var(--stroke)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--brutal-shadow)'; }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{act.icon}</div>
                <span className="font-label-caps" style={{ fontSize: 10, color: 'var(--on-surface)' }}>{act.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ── */}
      <section style={{ padding: '80px 20px', background: 'var(--surface)', borderTop: '4px solid var(--stroke)', borderBottom: '4px solid var(--stroke)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 className="font-display" style={{ fontSize: 'clamp(30px,5vw,52px)', textTransform: 'uppercase', marginBottom: 8, color: 'var(--on-surface)' }}>
              HOW WE <span style={{ color: 'var(--hot-pink-dark)' }}>OPERATE</span>
            </h2>
            <div style={{ height: 4, width: 60, background: 'var(--stroke)', margin: '16px auto 0' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            {features.map((f, i) => (
              <div key={i} className="brutal-card" style={{ padding: 24 }}>
                <div style={{ width: 48, height: 48, background: f.bg, border: '2px solid var(--stroke)', borderRadius: 4, boxShadow: '3px 3px 0 0 var(--stroke)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, color: f.color || '#000' }}>
                  {f.icon}
                </div>
                <h3 className="font-headline" style={{ fontSize: 15, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--on-surface)' }}>{f.title}</h3>
                <p style={{ color: 'var(--on-surface-muted)', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '80px 20px' }}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <div className="brutal-card" style={{ padding: '48px 40px', textAlign: 'center', background: 'var(--deep-purple)' }}>
            <h2 className="font-display" style={{ fontSize: 'clamp(28px,5vw,48px)', textTransform: 'uppercase', color: '#fff', marginBottom: 12 }}>
              READY TO FIND YOUR <span style={{ background: 'var(--cyber-lime)', color: '#000', padding: '0 6px' }}>BUDDY</span>?
            </h2>
            <p style={{ color: '#d1c4ff', fontSize: 16, marginBottom: 32, lineHeight: 1.6 }}>
              Join the community and start doing the things you love — with people who love them too.
            </p>
            <Link to="/register" className="btn-primary" style={{ fontSize: 15, padding: '14px 36px' }}>
              Create Free Account <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ borderTop: '4px solid var(--stroke)', background: 'var(--surface)', padding: '20px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src={GenZyncLogo} alt="GenZync" style={{ width: 30, height: 30, objectFit: 'contain' }} />
            <span className="font-headline" style={{ fontSize: 14, color: 'var(--on-surface)' }}>GenZ<span style={{ color: 'var(--hot-pink-dark)' }}>ync</span></span>
          </div>
          <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>© 2026 GenZync. Find your people.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

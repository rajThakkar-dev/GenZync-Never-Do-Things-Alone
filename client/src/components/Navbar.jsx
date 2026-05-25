import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Menu, X, Plus, MessageCircle, User, LogOut, Compass, Sun, Moon } from 'lucide-react';
import GenZyncLogo from '../assets/GenZync-logo.png';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getInitials = (name) =>
    name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';

  return (
    <nav style={{ background: 'var(--surface)', borderBottom: '4px solid var(--stroke)', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>

          {/* Logo */}
          <Link to={user ? '/feed' : '/'} style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <img src={GenZyncLogo} alt="GenZync" style={{ width: 36, height: 36, objectFit: 'contain' }} />
            <span className="font-headline" style={{ fontSize: 18, color: 'var(--on-surface)', display: 'none' }} id="nav-brand">
              GenZ<span style={{ color: 'var(--hot-pink-dark)' }}>ync</span>
            </span>
            <span className="font-headline" style={{ fontSize: 18, color: 'var(--on-surface)' }}>
              GenZ<span style={{ color: 'var(--hot-pink-dark)' }}>ync</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="hidden-mobile">
              <Link to="/feed" className="font-label-caps" style={{ padding: '6px 12px', color: 'var(--on-surface)', textDecoration: 'none', border: '2px solid transparent', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.1s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg)'; e.currentTarget.style.borderColor = 'var(--stroke)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}>
                <Compass size={14} /> Explore
              </Link>
              <Link to="/post/create" className="font-label-caps" style={{ padding: '6px 12px', color: 'var(--on-surface)', textDecoration: 'none', border: '2px solid transparent', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.1s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg)'; e.currentTarget.style.borderColor = 'var(--stroke)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}>
                <Plus size={14} /> Create
              </Link>
              <Link to="/chat" className="font-label-caps" style={{ padding: '6px 12px', color: 'var(--on-surface)', textDecoration: 'none', border: '2px solid transparent', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.1s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg)'; e.currentTarget.style.borderColor = 'var(--stroke)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}>
                <MessageCircle size={14} /> Chat
              </Link>
            </div>
          )}

          {/* Right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Theme Toggle Button */}
            <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle dark mode">
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {user ? (
              <div style={{ position: 'relative' }}>
                <button onClick={() => setProfileOpen(!profileOpen)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 10px', background: 'var(--surface)', border: '2px solid var(--stroke)', borderRadius: 4, cursor: 'pointer', boxShadow: '3px 3px 0 0 var(--stroke)', color: 'var(--on-surface)' }}>
                  {user.profilePhoto
                    ? <img src={user.profilePhoto} alt="" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--stroke)' }} />
                    : <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--cyber-lime)', border: '2px solid var(--stroke)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900, fontFamily: 'Montserrat' }}>{getInitials(user.name)}</div>
                  }
                  <span className="font-label-caps" style={{ maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</span>
                </button>

                {profileOpen && (
                  <>
                    <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setProfileOpen(false)} />
                    <div className="brutal-card animate-fade-in-up" style={{ position: 'absolute', right: 0, top: '110%', width: 220, zIndex: 50, overflow: 'hidden' }}>
                      <div style={{ padding: '10px 14px', borderBottom: '2px solid var(--stroke)', background: 'var(--bg)' }}>
                        <p className="font-headline" style={{ fontSize: 13, color: 'var(--on-surface)' }}>{user.name}</p>
                        <p style={{ fontSize: 11, color: 'var(--on-surface-muted)', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'Space Mono' }}>{user.email}</p>
                      </div>
                      <Link to="/profile/me" onClick={() => setProfileOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', textDecoration: 'none', color: 'var(--on-surface)', fontSize: 13, fontWeight: 600, borderBottom: '1px solid var(--stroke-light)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <User size={15} /> My Profile
                      </Link>
                      <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--hot-pink-dark)', fontSize: 13, fontWeight: 700, fontFamily: 'Hanken Grotesk' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-alt)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <LogOut size={15} /> Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to="/login" className="btn-secondary" style={{ padding: '6px 14px', fontSize: 12 }}>Log in</Link>
                <Link to="/register" className="btn-primary" style={{ padding: '6px 14px', fontSize: 12 }}>Sign up</Link>
              </div>
            )}

            {user && (
              <button onClick={() => setMobileOpen(!mobileOpen)}
                style={{ padding: 8, background: 'transparent', border: '2px solid var(--stroke)', borderRadius: 4, cursor: 'pointer', color: 'var(--on-surface)' }}
                className="show-mobile">
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && user && (
          <div className="animate-fade-in-up" style={{ borderTop: '2px solid var(--stroke)', paddingBottom: 12 }}>
            {[
              { to: '/feed', icon: <Compass size={18} />, label: 'Explore' },
              { to: '/post/create', icon: <Plus size={18} />, label: 'Create Activity' },
              { to: '/chat', icon: <MessageCircle size={18} />, label: 'Messages' },
            ].map(item => (
              <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)}
                className="font-label-caps"
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 4px', textDecoration: 'none', color: 'var(--on-surface)', borderBottom: '1px solid var(--stroke-light)' }}>
                {item.icon} {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @media (min-width: 640px) { .show-mobile { display: none !important; } }
        @media (max-width: 639px) { .hidden-mobile { display: none !important; } }
      `}</style>
    </nav>
  );
};

export default Navbar;

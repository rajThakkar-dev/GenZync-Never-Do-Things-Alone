import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, LogIn, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(formData.email, formData.password);
      toast.success('Welcome back! 👋');
      navigate('/feed');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dot-grid" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: 440 }} className="animate-fade-in-up">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, background: 'var(--cyber-lime)', border: '3px solid #000', boxShadow: '4px 4px 0 0 #000', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={24} fill="#000" color="#000" />
            </div>
            <span className="font-headline" style={{ fontSize: 22, color: '#000' }}>GenZ<span style={{ color: 'var(--hot-pink-dark)' }}>ync</span></span>
          </Link>
          <h1 className="font-display" style={{ fontSize: 36, textTransform: 'uppercase', color: '#000' }}>WELCOME BACK</h1>
          <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 4 }}>Log in to find your next buddy</p>
        </div>

        <div className="brutal-card" style={{ padding: 28 }}>
          {/* Header strip */}
          <div style={{ background: 'var(--cyber-lime)', margin: '-28px -28px 24px', padding: '10px 24px', borderBottom: '2px solid #000' }}>
            <p className="font-headline" style={{ fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.05em' }}>🔐 Sign In</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="font-label-caps" style={{ display: 'block', marginBottom: 6, color: '#000' }}>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange}
                className="input-field" placeholder="john@example.com" required />
            </div>
            <div>
              <label className="font-label-caps" style={{ display: 'block', marginBottom: 6, color: '#000' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange}
                  className="input-field" placeholder="Enter your password" style={{ paddingRight: 44 }} required />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--on-surface-muted)' }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: 14, marginTop: 4 }}>
              {loading
                ? <div style={{ width: 20, height: 20, border: '3px solid #000', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                : <><LogIn size={18} /> Log In</>
              }
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--on-surface-muted)', fontSize: 14 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--hot-pink-dark)', fontWeight: 700, textDecoration: 'none' }}>Sign up</Link>
        </p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};

export default Login;

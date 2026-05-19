import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, UserPlus, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (formData.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(formData.name, formData.email, formData.password);
      toast.success('Welcome to GenZync! 🎉');
      navigate('/feed');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dot-grid" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: 440 }} className="animate-fade-in-up">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, background: 'var(--cyber-lime)', border: '3px solid #000', boxShadow: '4px 4px 0 0 #000', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={24} fill="#000" color="#000" />
            </div>
            <span className="font-headline" style={{ fontSize: 22, color: '#000' }}>GenZ<span style={{ color: 'var(--hot-pink-dark)' }}>ync</span></span>
          </Link>
          <h1 className="font-display" style={{ fontSize: 34, textTransform: 'uppercase', color: '#000' }}>JOIN THE PULSE</h1>
          <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 4 }}>Start finding buddies for your next adventure</p>
        </div>

        <div className="brutal-card" style={{ padding: 28 }}>
          <div style={{ background: 'var(--hot-pink)', margin: '-28px -28px 24px', padding: '10px 24px', borderBottom: '2px solid #000' }}>
            <p className="font-headline" style={{ fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#fff' }}>🚀 Create Account</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'Full Name', name: 'name', type: 'text', placeholder: 'John Doe' },
              { label: 'Email', name: 'email', type: 'email', placeholder: 'john@example.com' },
            ].map(field => (
              <div key={field.name}>
                <label className="font-label-caps" style={{ display: 'block', marginBottom: 6 }}>{field.label}</label>
                <input type={field.type} name={field.name} value={formData[field.name]} onChange={handleChange}
                  className="input-field" placeholder={field.placeholder} required />
              </div>
            ))}

            <div>
              <label className="font-label-caps" style={{ display: 'block', marginBottom: 6 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange}
                  className="input-field" placeholder="Min 6 characters" style={{ paddingRight: 44 }} required />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--on-surface-muted)' }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="font-label-caps" style={{ display: 'block', marginBottom: 6 }}>Confirm Password</label>
              <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                className="input-field" placeholder="Repeat password" required />
            </div>

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: 14, marginTop: 4 }}>
              {loading
                ? <div style={{ width: 20, height: 20, border: '3px solid #000', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                : <><UserPlus size={18} /> Create Account</>
              }
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--on-surface-muted)', fontSize: 14 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--hot-pink-dark)', fontWeight: 700, textDecoration: 'none' }}>Log in</Link>
        </p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};

export default Register;

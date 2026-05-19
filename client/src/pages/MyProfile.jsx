import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Camera, Save, ArrowLeft, Loader2, Check, X, Clock } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { getDefaultAvatar, formatDate } from '../utils/constants';
import toast from 'react-hot-toast';

const MyProfile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '', city: '', interests: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [requests, setRequests] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [activeTab, setActiveTab] = useState('requests');

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', bio: user.bio || '', city: user.city || '', interests: user.interests?.join(', ') || '' });
      fetchRequests();
    }
  }, [user]);

  const fetchRequests = async () => {
    try {
      const [inc, out] = await Promise.all([api.get('/requests/incoming'), api.get('/requests/outgoing')]);
      setRequests(inc.data.requests);
      setOutgoing(out.data.requests);
    } catch {}
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/me', form);
      updateUser(data.user);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('photo', file);
    setUploading(true);
    try {
      const { data } = await api.post('/users/me/photo', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(data.user);
      toast.success('Photo updated!');
    } catch (err) { toast.error(err.message); }
    finally { setUploading(false); }
  };

  const handleRequest = async (requestId, status) => {
    try {
      await api.put(`/requests/${requestId}`, { status });
      toast.success(status === 'accepted' ? 'Buddy accepted! 🎉' : 'Request declined');
      fetchRequests();
    } catch (err) { toast.error(err.message); }
  };

  if (!user) return null;

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  const tabs = [
    { key: 'requests', label: 'Incoming Requests', count: pendingCount },
    { key: 'outgoing', label: 'My Requests', count: outgoing.length },
  ];

  return (
    <div style={{ minHeight: '100vh', padding: '32px 20px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <button onClick={() => navigate(-1)} className="btn-secondary" style={{ marginBottom: 24, padding: '8px 14px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Profile card */}
        <div className="brutal-card animate-fade-in-up" style={{ overflow: 'hidden', marginBottom: 24 }}>
          <div style={{ background: 'var(--cyber-lime)', padding: '12px 24px', borderBottom: '2px solid #000' }}>
            <p className="font-headline" style={{ fontSize: 14, textTransform: 'uppercase' }}>⚡ My Profile</p>
          </div>

          <div style={{ padding: 24, display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            {/* Avatar upload */}
            <div style={{ position: 'relative', flexShrink: 0 }} className="avatar-group">
              {user.profilePhoto
                ? <img src={user.profilePhoto} alt="" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '3px solid #000', boxShadow: '4px 4px 0 0 #000' }} />
                : <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--cyber-lime)', border: '3px solid #000', boxShadow: '4px 4px 0 0 #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26 }}>
                    {getDefaultAvatar(user.name)}
                  </div>
              }
              <label style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.55)', borderRadius: '50%', cursor: 'pointer', opacity: 0, transition: 'opacity 0.2s', border: '3px solid #000' }}
                className="avatar-overlay">
                {uploading ? <div style={{ width: 20, height: 20, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> : <Camera size={22} color="#fff" />}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
              </label>
            </div>

            <div style={{ flex: 1, minWidth: 180 }}>
              {editing ? (
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { name: 'name', placeholder: 'Name', required: true },
                    { name: 'city', placeholder: 'City' },
                    { name: 'interests', placeholder: 'Interests (comma separated)' },
                  ].map(f => (
                    <div key={f.name}>
                      <label className="font-label-caps" style={{ display: 'block', marginBottom: 4, fontSize: 10 }}>{f.name.toUpperCase()}</label>
                      <input name={f.name} value={form[f.name]} onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                        className="input-field" placeholder={f.placeholder} required={f.required} />
                    </div>
                  ))}
                  <div>
                    <label className="font-label-caps" style={{ display: 'block', marginBottom: 4, fontSize: 10 }}>BIO</label>
                    <textarea name="bio" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })}
                      className="input-field" placeholder="Bio" rows={2} maxLength={300} style={{ resize: 'none' }} />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '8px 16px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                      {saving ? <div style={{ width: 14, height: 14, border: '2px solid #000', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> : <Save size={14} />}
                      Save
                    </button>
                    <button type="button" onClick={() => setEditing(false)} className="btn-secondary" style={{ padding: '8px 16px', fontSize: 12 }}>Cancel</button>
                  </div>
                </form>
              ) : (
                <>
                  <h1 className="font-display" style={{ fontSize: 24, textTransform: 'uppercase', marginBottom: 2 }}>{user.name}</h1>
                  <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginBottom: 4 }}>{user.email}</p>
                  {user.city && <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginBottom: 6 }}>📍 {user.city}</p>}
                  {user.bio && <p style={{ fontSize: 13, color: 'var(--on-surface-muted)', lineHeight: 1.6, marginBottom: 8 }}>{user.bio}</p>}
                  {user.interests?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
                      {user.interests.map(i => (
                        <span key={i} className="font-label-caps" style={{ background: 'var(--cyber-lime)', border: '2px solid #000', borderRadius: 9999, padding: '2px 10px', fontSize: 9 }}>{i}</span>
                      ))}
                    </div>
                  )}
                  <button onClick={() => setEditing(true)} className="btn-secondary" style={{ padding: '7px 14px', fontSize: 12 }}>Edit Profile</button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16, background: '#fff', border: '2px solid #000', borderRadius: 4, padding: 6, boxShadow: 'var(--brutal-shadow)' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`brutal-tab ${activeTab === t.key ? 'active' : ''}`}
              style={{ flex: 1, fontSize: 11 }}>
              {t.label}
              {t.count > 0 && (
                <span style={{ marginLeft: 6, background: activeTab === t.key ? '#000' : 'var(--hot-pink)', color: '#fff', border: '1px solid #000', borderRadius: 9999, padding: '1px 6px', fontSize: 9 }}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Incoming requests */}
        {activeTab === 'requests' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {requests.length === 0
              ? <div className="brutal-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
                  <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>No incoming requests</p>
                </div>
              : requests.map(r => (
                  <div key={r._id} className="brutal-card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Link to={`/profile/${r.sender?._id}`} style={{ textDecoration: 'none', flexShrink: 0 }}>
                      {r.sender?.profilePhoto
                        ? <img src={r.sender.profilePhoto} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid #000' }} />
                        : <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--cyber-lime)', border: '2px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 13 }}>
                            {getDefaultAvatar(r.sender?.name)}
                          </div>
                      }
                    </Link>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="font-headline" style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.sender?.name} wants to join
                      </p>
                      <Link to={`/post/${r.post?._id}`} className="font-label-caps" style={{ fontSize: 10, color: 'var(--electric-blue)', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block', whiteSpace: 'nowrap' }}>
                        {r.post?.title}
                      </Link>
                    </div>
                    {r.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <button onClick={() => handleRequest(r._id, 'accepted')}
                          style={{ width: 34, height: 34, background: '#dcfce7', border: '2px solid #000', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '2px 2px 0 0 #000', transition: 'transform 0.08s, box-shadow 0.08s' }}
                          onMouseEnter={e => { e.currentTarget.style.transform = 'translate(-1px,-1px)'; e.currentTarget.style.boxShadow = '4px 4px 0 0 #000'; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '2px 2px 0 0 #000'; }}>
                          <Check size={16} color="#15803d" />
                        </button>
                        <button onClick={() => handleRequest(r._id, 'declined')}
                          style={{ width: 34, height: 34, background: '#fee2e2', border: '2px solid #000', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '2px 2px 0 0 #000', transition: 'transform 0.08s, box-shadow 0.08s' }}
                          onMouseEnter={e => { e.currentTarget.style.transform = 'translate(-1px,-1px)'; e.currentTarget.style.boxShadow = '4px 4px 0 0 #000'; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '2px 2px 0 0 #000'; }}>
                          <X size={16} color="#991b1b" />
                        </button>
                      </div>
                    ) : (
                      <span className="font-label-caps" style={{ fontSize: 10, padding: '4px 10px', border: '2px solid #000', borderRadius: 9999, background: r.status === 'accepted' ? '#dcfce7' : '#fee2e2', flexShrink: 0 }}>
                        {r.status}
                      </span>
                    )}
                  </div>
                ))
            }
          </div>
        )}

        {/* Outgoing requests */}
        {activeTab === 'outgoing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {outgoing.length === 0
              ? <div className="brutal-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
                  <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>You haven't sent any requests</p>
                </div>
              : outgoing.map(r => (
                  <div key={r._id} className="brutal-card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 36, height: 36, background: 'var(--bg)', border: '2px solid #000', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Clock size={16} color="var(--on-surface-muted)" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Link to={`/post/${r.post?._id}`} className="font-headline" style={{ fontSize: 14, color: '#000', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block', whiteSpace: 'nowrap' }}>
                        {r.post?.title}
                      </Link>
                      <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 2 }}>{formatDate(r.createdAt)}</p>
                    </div>
                    <span className="font-label-caps" style={{
                      fontSize: 10, padding: '4px 10px', border: '2px solid #000', borderRadius: 9999, flexShrink: 0,
                      background: r.status === 'pending' ? '#fef3c7' : r.status === 'accepted' ? '#dcfce7' : '#fee2e2',
                    }}>
                      {r.status}
                    </span>
                  </div>
                ))
            }
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        .avatar-group:hover .avatar-overlay { opacity: 1 !important; }
      `}</style>
    </div>
  );
};

export default MyProfile;

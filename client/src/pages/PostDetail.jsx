import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Users, ArrowLeft, Send, UserPlus, Check, X, Edit, Trash2, Loader2, FileText, AlignLeft, Tag } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import CategoryBadge from '../components/CategoryBadge';
import { formatDate, formatTime, getDefaultAvatar, CATEGORIES } from '../utils/constants';
import toast from 'react-hot-toast';
import LocationViewer from '../components/LocationViewer';
import LocationPicker from '../components/LocationPicker';

const PostDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [buddies, setBuddies] = useState([]);
  const [userRequestStatus, setUserRequestStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: null, message: '' });

  useEffect(() => { fetchPost(); }, [id]);

  const fetchPost = async () => {
    try {
      const { data } = await api.get(`/posts/${id}`);
      setPost(data.post);
      setBuddies(data.buddies || []);
      setUserRequestStatus(data.userRequestStatus);
      const formatLocalDatetime = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      };

      setEditForm({ 
        title: data.post.title, 
        description: data.post.description,
        category: data.post.category || '',
        dateTime: formatLocalDatetime(data.post.dateTime),
        city: data.post.location?.city || '',
        area: data.post.location?.area || '',
        lat: data.post.location?.coordinates?.lat || null,
        lng: data.post.location?.coordinates?.lng || null,
        address: data.post.location?.address || '',
        maxBuddies: data.post.maxBuddies || 2,
      });
    } catch {
      toast.error('Post not found');
      navigate('/feed');
    } finally { setLoading(false); }
  };

  const handleJoinRequest = async () => {
    setRequesting(true);
    try {
      await api.post(`/requests/${id}`);
      setUserRequestStatus('pending');
      toast.success('Join request sent! ✉️');
    } catch (err) { toast.error(err.message); }
    finally { setRequesting(false); }
  };

  const handleCancelRequest = () => {
    setConfirmModal({ isOpen: true, type: 'cancel', message: 'Are you sure you want to cancel your join request?' });
  };

  const executeCancelRequest = async () => {
    setConfirmModal({ isOpen: false, type: null, message: '' });
    setCancelling(true);
    try {
      await api.delete(`/requests/${id}`);
      setUserRequestStatus(null);
      toast.success('Join request cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to cancel request');
    } finally {
      setCancelling(false);
    }
  };

  const handleDelete = () => {
    setConfirmModal({ isOpen: true, type: 'delete', message: 'Are you sure you want to delete this activity? This cannot be undone.' });
  };

  const executeDelete = async () => {
    setConfirmModal({ isOpen: false, type: null, message: '' });
    try {
      await api.delete(`/posts/${id}`);
      toast.success('Post deleted');
      navigate('/feed');
    } catch (err) { toast.error(err.message); }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: name === 'maxBuddies' ? parseInt(value) || '' : value }));
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title || !editForm.description || !editForm.category || !editForm.dateTime || !editForm.city) { 
      toast.error('Please fill all required fields'); 
      return; 
    }
    try {
      const postData = { 
        title: editForm.title, 
        description: editForm.description, 
        category: editForm.category, 
        dateTime: editForm.dateTime, 
        location: { 
          city: editForm.city, 
          area: editForm.area,
          address: editForm.address,
          coordinates: (editForm.lat && editForm.lng) ? { lat: editForm.lat, lng: editForm.lng } : undefined
        }, 
        maxBuddies: editForm.maxBuddies 
      };
      const { data } = await api.put(`/posts/${id}`, postData);
      setPost(data.post);
      setEditing(false);
      toast.success('Post updated!');
    } catch (err) { toast.error(err.message); }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 36, height: 36, border: '4px solid var(--stroke)', borderTopColor: 'var(--cyber-lime)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
  if (!post) return null;

  const isCreator = user && post.creator?._id === user._id;
  const isExpired = post.status === 'expired' || new Date(post.dateTime) < new Date();
  const fillPct = (post.currentBuddies / post.maxBuddies) * 100;

  const statusText = isExpired ? '⏰ EXPIRED' : post.status === 'closed' ? '🔒 FULL' : '🟢 OPEN';
  const statusBg = isExpired ? 'var(--status-error-bg)' : post.status === 'closed' ? 'var(--status-warning-bg)' : 'var(--status-success-bg)';
  const statusColor = isExpired ? 'var(--status-error-text)' : post.status === 'closed' ? 'var(--status-warning-text)' : 'var(--status-success-text)';

  return (
    <div style={{ minHeight: '100vh', padding: '32px 20px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <button onClick={() => navigate(-1)} className="btn-secondary" style={{ marginBottom: 24, padding: '8px 14px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div className="brutal-card animate-fade-in-up" style={{ overflow: 'hidden' }}>
          {/* Header strip */}
          <div style={{ background: 'var(--deep-purple)', padding: '14px 24px', borderBottom: '2px solid var(--stroke)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <CategoryBadge category={post.category} size="md" />
            <span className="font-label-caps" style={{ background: statusBg, color: statusColor, border: '1px solid var(--stroke)', borderRadius: 9999, padding: '4px 12px', fontSize: 10 }}>
              {statusText}
            </span>
          </div>

          <div style={{ padding: 24 }}>
            <h1 className="font-headline" style={{ fontSize: 'clamp(20px,4vw,30px)', marginBottom: 10, lineHeight: 1.3, color: 'var(--on-surface)' }}>{post.title}</h1>
            <p style={{ color: 'var(--on-surface-muted)', lineHeight: 1.7, marginBottom: 20 }}>{post.description}</p>

            {/* Meta info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20, padding: 16, background: 'var(--bg)', border: '2px solid var(--stroke)', borderRadius: 4 }}>
              {[
                { icon: <Calendar size={14} color="var(--electric-blue)" />, text: formatDate(post.dateTime) },
                { icon: <Clock size={14} color="var(--electric-blue)" />, text: formatTime(post.dateTime) },
                { icon: <MapPin size={14} color="var(--hot-pink-dark)" />, text: `${post.location.area ? post.location.area + ', ' : ''}${post.location.city}` },
                { icon: <Users size={14} color="#15803d" />, text: `${post.currentBuddies} / ${post.maxBuddies} buddies joined` },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="font-label-caps">
                  {item.icon}
                  <span style={{ fontSize: 11, color: 'var(--on-surface)' }}>{item.text}</span>
                </div>
              ))}
            </div>

            {/* Exact Location Map */}
            {post.location?.coordinates?.lat && post.location?.coordinates?.lng && (
              <div style={{ marginBottom: 20 }}>
                <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginBottom: 10 }}>Exact Location</p>
                <LocationViewer 
                  lat={post.location.coordinates.lat} 
                  lng={post.location.coordinates.lng} 
                  address={post.location.address || `${post.location.area ? post.location.area + ', ' : ''}${post.location.city}`} 
                />
              </div>
            )}

            {/* Progress bar */}
            <div style={{ height: 10, background: 'var(--stroke-light)', border: '2px solid var(--stroke)', borderRadius: 0, overflow: 'hidden', marginBottom: 20 }}>
              <div style={{ height: '100%', background: 'var(--cyber-lime)', width: `${fillPct}%`, transition: 'width 0.5s ease' }} />
            </div>

            {/* Stitch line */}
            <div style={{ height: 2, background: 'var(--electric-blue)', margin: '0 0 20px' }} />

            {/* Creator */}
            <div style={{ marginBottom: 20 }}>
              <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginBottom: 10 }}>Organized by</p>
              <Link to={`/profile/${post.creator?._id}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 12 }}>
                {post.creator?.profilePhoto
                  ? <img src={post.creator.profilePhoto} alt="" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--stroke)' }} />
                  : <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--cyber-lime)', border: '3px solid var(--stroke)', boxShadow: '3px 3px 0 0 var(--stroke)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 16, color: '#000' }}>
                      {getDefaultAvatar(post.creator?.name)}
                    </div>
                }
                <div>
                  <p className="font-headline" style={{ fontSize: 16, color: 'var(--on-surface)' }}>{post.creator?.name}</p>
                  <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>
                    {post.creator?.city || 'No city'} {post.creator?.rating > 0 && `• ⭐ ${post.creator.rating.toFixed(1)}`}
                  </p>
                </div>
              </Link>
            </div>

            {/* Accepted buddies */}
            {buddies.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginBottom: 10 }}>Buddies Joined ({buddies.length})</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {buddies.map(b => (
                    <Link key={b._id} to={`/profile/${b._id}`}
                      style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface)', border: '2px solid var(--stroke)', borderRadius: 9999, padding: '4px 10px', boxShadow: '2px 2px 0 0 var(--stroke)', fontSize: 13, fontWeight: 600, color: 'var(--on-surface)' }}>
                      {b.profilePhoto
                        ? <img src={b.profilePhoto} alt="" style={{ width: 22, height: 22, borderRadius: '50%', border: '1px solid var(--stroke)' }} />
                        : <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--cyber-lime)', border: '1px solid var(--stroke)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 900, fontFamily: 'Montserrat' }}>{getDefaultAvatar(b.name)}</div>
                      }
                      {b.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Stitch line */}
            <div style={{ height: 2, background: 'var(--stroke)', marginBottom: 20 }} />

            {/* Actions */}
            {isCreator ? (
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setEditing(true)} className="btn-secondary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Edit size={15} /> Edit
                </button>
                <button onClick={handleDelete} className="btn-danger" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            ) : user ? (
              !isExpired && post.status === 'open' ? (
                userRequestStatus === 'accepted' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                    <span className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--status-success-bg)', border: '2px solid var(--stroke)', borderRadius: 4, padding: '8px 14px', color: 'var(--status-success-text)' }}>
                      <Check size={16} /> You're in!
                    </span>
                    <Link to={`/chat/${post.creator?._id}`} className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <Send size={15} /> Chat with organizer
                    </Link>
                  </div>
                ) : userRequestStatus === 'pending' ? (
                  <div style={{ display: 'flex', gap: 10, alignItems: 'stretch' }}>
                    <span className="font-label-caps" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, background: 'var(--status-warning-bg)', color: 'var(--status-warning-text)', border: '2px solid var(--stroke)', borderRadius: 4, padding: '12px 16px' }}>
                      ⏳ Request pending — hang tight!
                    </span>
                    <button onClick={handleCancelRequest} disabled={cancelling} className="btn-secondary" style={{ padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      {cancelling ? <div style={{ width: 16, height: 16, border: '2px solid var(--on-surface)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> : <><X size={16} /> Cancel</>}
                    </button>
                  </div>
                ) : userRequestStatus === 'declined' ? (
                  <span className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--status-error-bg)', border: '2px solid var(--stroke)', borderRadius: 4, padding: '12px 16px', color: 'var(--status-error-text)' }}>
                    <X size={16} /> Request declined
                  </span>
                ) : (
                  <button onClick={handleJoinRequest} disabled={requesting} className="btn-pink" style={{ width: '100%', padding: '14px', fontSize: 14 }}>
                    {requesting
                      ? <div style={{ width: 20, height: 20, border: '3px solid var(--stroke)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                      : <><UserPlus size={18} /> Request to Join</>
                    }
                  </button>
                )
              ) : (
                <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', textAlign: 'center', padding: 12 }}>This activity is no longer accepting requests.</p>
              )
            ) : (
              <Link to="/login" className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 14 }}>Log in to join</Link>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="brutal-card animate-fade-in-up" style={{ background: 'var(--bg)', padding: 24, maxWidth: 400, width: '100%' }}>
            <h3 className="font-headline" style={{ fontSize: 20, marginBottom: 12, color: 'var(--on-surface)' }}>Confirm Action</h3>
            <p style={{ color: 'var(--on-surface-muted)', marginBottom: 24, lineHeight: 1.5 }}>
              {confirmModal.message}
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setConfirmModal({ isOpen: false, type: null, message: '' })} 
                className="btn-secondary font-label-caps" 
                style={{ padding: '10px 16px', fontSize: 13 }}
              >
                Go Back
              </button>
              <button 
                onClick={confirmModal.type === 'cancel' ? executeCancelRequest : executeDelete} 
                className="btn-danger font-label-caps" 
                style={{ padding: '10px 16px', fontSize: 13 }}
              >
                Yes, I'm sure
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="brutal-card animate-fade-in-up" style={{ background: 'var(--bg)', padding: 24, maxWidth: 500, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 className="font-headline" style={{ fontSize: 20, color: 'var(--on-surface)' }}>Edit Activity</h3>
              <button onClick={() => setEditing(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--on-surface)', display: 'flex' }}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleEdit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                  <FileText size={12} /> Title *
                </label>
                <input name="title" value={editForm.title} onChange={handleEditChange} className="input-field font-headline"
                  placeholder="e.g., Morning run at the park" maxLength={100} required style={{ fontSize: 18 }} />
              </div>

              <div>
                <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                  <AlignLeft size={12} /> Description *
                </label>
                <textarea name="description" value={editForm.description} onChange={handleEditChange} className="input-field"
                  placeholder="Describe the activity, what to expect, skill level needed..." rows={4} maxLength={1000} required style={{ resize: 'none' }} />
                <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 4 }}>{editForm.description?.length || 0}/1000</p>
              </div>

              <div>
                <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                  <Tag size={12} /> Category *
                </label>
                <select name="category" value={editForm.category} onChange={handleEditChange} className="input-field" required>
                  <option value="">Select a category</option>
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
                </select>
              </div>

              <div>
                <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                  <Calendar size={12} /> Date & Time *
                </label>
                <input type="datetime-local" name="dateTime" value={editForm.dateTime} onChange={handleEditChange}
                  className="input-field" required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                    <MapPin size={12} /> City *
                  </label>
                  <input name="city" value={editForm.city} onChange={handleEditChange} className="input-field" placeholder="e.g., Mumbai" required />
                </div>
                <div>
                  <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                    <MapPin size={12} /> Area
                  </label>
                  <input name="area" value={editForm.area} onChange={handleEditChange} className="input-field" placeholder="e.g., Bandra West" />
                </div>
              </div>

              <div>
                <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                  <MapPin size={12} /> Exact Location (Optional)
                </label>
                <LocationPicker 
                  initialPosition={editForm.lat && editForm.lng ? { lat: editForm.lat, lng: editForm.lng } : null} 
                  onLocationSelect={(lat, lng, address) => {
                    setEditForm(prev => ({ ...prev, lat, lng, address }));
                  }} 
                />
              </div>

              <div>
                <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                  <Users size={12} /> Max Buddies *
                </label>
                <input type="number" name="maxBuddies" value={editForm.maxBuddies} onChange={handleEditChange}
                  className="input-field" style={{ width: 100 }} min={1} max={20} required />
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button type="submit" className="btn-primary" style={{ padding: '12px 16px', fontSize: 14, flex: 1 }}>Save Changes</button>
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary" style={{ padding: '12px 16px', fontSize: 14 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};

export default PostDetail;

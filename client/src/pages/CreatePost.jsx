import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, Tag, FileText, AlignLeft, ArrowLeft, Send } from 'lucide-react';
import api from '../utils/api';
import { CATEGORIES } from '../utils/constants';
import toast from 'react-hot-toast';
import LocationPicker from '../components/LocationPicker';

const CreatePost = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: '', dateTime: '', city: '', area: '', lat: null, lng: null, address: '', maxBuddies: 2 });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === 'maxBuddies' ? parseInt(value) || '' : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.category || !form.dateTime || !form.city) { toast.error('Please fill all required fields'); return; }
    if (new Date(form.dateTime) <= new Date()) { toast.error('Activity date must be in the future'); return; }
    setLoading(true);
    try {
      const postData = { 
        title: form.title, 
        description: form.description, 
        category: form.category, 
        dateTime: form.dateTime, 
        location: { 
          city: form.city, 
          area: form.area,
          address: form.address,
          coordinates: (form.lat && form.lng) ? { lat: form.lat, lng: form.lng } : undefined
        }, 
        maxBuddies: form.maxBuddies 
      };
      const { data } = await api.post('/posts', postData);
      toast.success('Activity posted! 🎉');
      navigate(`/post/${data.post._id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: 'Title', name: 'title', type: 'text', icon: <FileText size={14} />, placeholder: 'e.g., Morning run at the park', maxLength: 100 },
  ];

  return (
    <div style={{ minHeight: '100vh', padding: '32px 20px' }}>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <button onClick={() => navigate(-1)} className="btn-secondary" style={{ marginBottom: 24, padding: '8px 14px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div style={{ marginBottom: 28 }}>
          <h1 className="font-display" style={{ fontSize: 36, textTransform: 'uppercase', color: 'var(--on-surface)' }}>CREATE ACTIVITY</h1>
          <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 4 }}>Post what you want to do and find a buddy</p>
        </div>

        <div className="brutal-card">
          {/* Header strip */}
          <div style={{ background: 'var(--cyber-lime)', padding: '12px 24px', borderBottom: '2px solid var(--stroke)', display: 'flex', alignItems: 'center', gap: 8, color: '#000' }}>
            <Send size={18} />
            <span className="font-headline" style={{ fontSize: 14, textTransform: 'uppercase' }}>New Activity</span>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                <FileText size={12} /> Title *
              </label>
              <input name="title" value={form.title} onChange={handleChange} className="input-field"
                placeholder="e.g., Morning run at the park" maxLength={100} required />
            </div>

            <div>
              <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                <AlignLeft size={12} /> Description *
              </label>
              <textarea name="description" value={form.description} onChange={handleChange} className="input-field"
                placeholder="Describe the activity, what to expect, skill level needed..." rows={4} maxLength={1000} required style={{ resize: 'none' }} />
              <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 4 }}>{form.description.length}/1000</p>
            </div>

            <div>
              <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                <Tag size={12} /> Category *
              </label>
              <select name="category" value={form.category} onChange={handleChange} className="input-field" required>
                <option value="">Select a category</option>
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
              </select>
            </div>

            <div>
              <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                <Calendar size={12} /> Date & Time *
              </label>
              <input type="datetime-local" name="dateTime" value={form.dateTime} onChange={handleChange}
                className="input-field" required min={new Date().toISOString().slice(0, 16)} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                  <MapPin size={12} /> City *
                </label>
                <input name="city" value={form.city} onChange={handleChange} className="input-field" placeholder="e.g., Mumbai" required />
              </div>
              <div>
                <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                  <MapPin size={12} /> Area
                </label>
                <input name="area" value={form.area} onChange={handleChange} className="input-field" placeholder="e.g., Bandra West" />
              </div>
            </div>

            <div>
              <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                <MapPin size={12} /> Exact Location (Optional)
              </label>
              <LocationPicker 
                initialPosition={form.lat && form.lng ? { lat: form.lat, lng: form.lng } : null} 
                onLocationSelect={(lat, lng, address) => {
                  setForm(prev => ({ ...prev, lat, lng, address }));
                }} 
              />
            </div>

            <div>
              <label className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: 'var(--on-surface)' }}>
                <Users size={12} /> Max Buddies *
              </label>
              <input type="number" name="maxBuddies" value={form.maxBuddies} onChange={handleChange}
                className="input-field" style={{ width: 100 }} min={1} max={20} required />
              <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 4 }}>How many people can join (1-20)</p>
            </div>

            {/* Divider */}
            <div style={{ height: 2, background: 'var(--stroke)', margin: '4px 0' }} />

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 14 }}>
              {loading
                ? <div style={{ width: 20, height: 20, border: '3px solid #000', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                : <><Send size={18} /> Post Activity</>
              }
            </button>
          </form>
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};

export default CreatePost;

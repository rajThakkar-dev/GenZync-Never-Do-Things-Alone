import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Star, Calendar, MessageCircle, Loader2, StarIcon } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import RatingModal from '../components/RatingModal';
import { getDefaultAvatar, formatDate } from '../utils/constants';
import toast from 'react-hot-toast';

/* ─── tiny Activity Picker Modal ─── */
const ActivityPickerModal = ({ isOpen, onClose, activities, onSelect }) => {
  if (!isOpen) return null;
  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={onClose}
    >
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)' }} />
      <div
        className="brutal-card animate-fade-in-up"
        style={{ position: 'relative', width: '100%', maxWidth: 440, padding: 24, maxHeight: '80vh', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}
      >
        <h3 className="font-display" style={{ fontSize: 20, marginBottom: 6 }}>PICK AN ACTIVITY</h3>
        <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginBottom: 20 }}>
          Choose which shared activity you want to rate for
        </p>
        <div style={{ height: 3, background: 'var(--cyber-lime)', border: '1px solid #000', marginBottom: 20 }} />

        {activities.length === 0 ? (
          <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', textAlign: 'center', padding: '24px 0' }}>
            No past shared activities found
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activities.map(a => (
              <button
                key={a._id}
                onClick={() => onSelect(a)}
                style={{
                  textAlign: 'left', width: '100%',
                  background: '#fff', border: '2px solid #000', borderRadius: 4,
                  padding: '12px 16px', cursor: 'pointer',
                  boxShadow: '3px 3px 0 0 #000',
                  transition: 'transform 0.08s, box-shadow 0.08s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translate(-2px,-2px)'; e.currentTarget.style.boxShadow = '5px 5px 0 0 #000'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '3px 3px 0 0 #000'; }}
              >
                <p className="font-headline" style={{ fontSize: 14, color: '#000' }}>{a.title}</p>
                <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 4 }}>
                  {formatDate(a.dateTime)} · {a.location?.city}
                </p>
              </button>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          className="btn-secondary"
          style={{ width: '100%', marginTop: 18, fontSize: 12 }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

/* ─── Main Profile Page ─── */
const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [loading, setLoading] = useState(true);

  // Rating flow state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [sharedActivities, setSharedActivities] = useState([]);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [loadingActivities, setLoadingActivities] = useState(false);

  useEffect(() => { fetchProfile(); fetchRatings(); }, [id]);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get(`/users/${id}`);
      setProfileData(data);
    } catch { toast.error('Profile not found'); }
    finally { setLoading(false); }
  };

  const fetchRatings = async () => {
    try {
      const { data } = await api.get(`/ratings/${id}`);
      setRatings(data.ratings);
    } catch {}
  };

  /* Fetch past activities where both users participated */
  const handleOpenRatingFlow = async () => {
    setLoadingActivities(true);
    try {
      // Fetch posts created by target user (they're the "creator" side)
      const { data: targetData } = await api.get(`/users/${id}`);
      const createdByTarget = targetData.postsCreated || [];

      // Fetch activities joined by current user that are now past
      const { data: meData } = await api.get(`/users/${currentUser._id}`);
      const joinedByMe = meData.activitiesJoined || [];

      // Combine: expired posts where either:
      //   - target created it and it's in my joined list
      //   - I created it and target joined it (they're in activitiesJoined of target)
      const targetJoined = targetData.activitiesJoined || [];

      const now = new Date();

      const shared = [];
      const seen = new Set();

      // Posts created by target that I joined
      for (const p of joinedByMe) {
        if (p.creator === id || p.creator?._id === id) {
          if (new Date(p.dateTime) < now && !seen.has(p._id)) {
            shared.push(p);
            seen.add(p._id);
          }
        }
      }
      // Posts created by me that target joined
      for (const p of targetJoined) {
        if (p.creator === currentUser._id || p.creator?._id === currentUser._id) {
          if (new Date(p.dateTime) < now && !seen.has(p._id)) {
            shared.push(p);
            seen.add(p._id);
          }
        }
      }
      // Posts created by target that are past (target might be rateable as creator)
      for (const p of createdByTarget) {
        if (new Date(p.dateTime) < now && !seen.has(p._id)) {
          // Include if I joined it (check joinedByMe again)
          const didIJoin = joinedByMe.some(j => j._id === p._id);
          if (didIJoin) { shared.push(p); seen.add(p._id); }
        }
      }

      setSharedActivities(shared);
      setPickerOpen(true);
    } catch (err) {
      toast.error('Could not load shared activities');
    } finally {
      setLoadingActivities(false);
    }
  };

  const handleActivitySelect = (activity) => {
    setSelectedActivity(activity);
    setPickerOpen(false);
    setRatingOpen(true);
  };

  const handleRatingSubmit = async ({ stars, review }) => {
    await api.post(`/ratings/${id}`, {
      stars,
      review,
      postId: selectedActivity._id,
    });
    toast.success('Rating submitted! ⭐');
    fetchRatings();        // refresh ratings tab
    fetchProfile();        // refresh star count in header
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 36, height: 36, border: '4px solid #000', borderTopColor: 'var(--cyber-lime)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
  if (!profileData) return null;

  const { user: profileUser, postsCreated, activitiesJoined, buddyCount } = profileData;
  const isMe = currentUser?._id === profileUser._id;

  const tabs = [
    { key: 'posts', label: 'Posts', count: postsCreated?.length },
    { key: 'joined', label: 'Joined', count: activitiesJoined?.length },
    { key: 'ratings', label: 'Ratings', count: ratings.length },
  ];

  return (
    <div style={{ minHeight: '100vh', padding: '32px 20px' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>

        {/* Profile header card */}
        <div className="brutal-card animate-fade-in-up" style={{ overflow: 'hidden', marginBottom: 24 }}>
          {/* Header strip */}
          <div style={{ background: 'var(--deep-purple)', padding: '14px 24px', borderBottom: '2px solid #000' }}>
            <p className="font-label-caps" style={{ color: 'var(--cyber-lime)' }}>👤 User Profile</p>
          </div>

          <div style={{ padding: '24px', display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
            {/* Avatar */}
            <div style={{ flexShrink: 0 }}>
              {profileUser.profilePhoto
                ? <img src={profileUser.profilePhoto} alt="" style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', border: '4px solid #000', boxShadow: '5px 5px 0 0 #000' }} />
                : <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--cyber-lime)', border: '4px solid #000', boxShadow: '5px 5px 0 0 #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32 }}>
                    {getDefaultAvatar(profileUser.name)}
                  </div>
              }
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <h1 className="font-display" style={{ fontSize: 28, textTransform: 'uppercase', marginBottom: 4 }}>{profileUser.name}</h1>
              {profileUser.city && (
                <p className="font-label-caps" style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--on-surface-muted)', marginBottom: 8 }}>
                  <MapPin size={12} /> {profileUser.city}
                </p>
              )}
              {profileUser.bio && <p style={{ color: 'var(--on-surface-muted)', fontSize: 14, lineHeight: 1.6, marginBottom: 10, maxWidth: 480 }}>{profileUser.bio}</p>}

              {/* Interests */}
              {profileUser.interests?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                  {profileUser.interests.map(interest => (
                    <span key={interest} className="font-label-caps" style={{ background: '#fff', border: '2px solid #000', borderRadius: 9999, padding: '3px 10px', fontSize: 10, boxShadow: '2px 2px 0 0 #000' }}>
                      {interest}
                    </span>
                  ))}
                </div>
              )}

              {/* Stats row */}
              <div className="brutal-card" style={{ display: 'inline-flex', overflow: 'hidden', marginBottom: 16 }}>
                {[
                  { val: postsCreated?.length || 0, label: 'Activities' },
                  { val: buddyCount || 0, label: 'Buddies' },
                  { val: profileUser.rating > 0 ? `${profileUser.rating.toFixed(1)}⭐` : '—', label: `${profileUser.ratingCount} ratings` },
                ].map((s, i) => (
                  <div key={i} style={{ padding: '10px 20px', borderRight: i < 2 ? '2px solid #000' : 'none', textAlign: 'center' }}>
                    <p className="font-display" style={{ fontSize: 20 }}>{s.val}</p>
                    <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', fontSize: 9 }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {isMe
                ? <Link to="/profile/me" className="btn-secondary" style={{ fontSize: 12 }}>Edit Profile</Link>
                : currentUser && (
                  <>
                    <Link to={`/chat/${profileUser._id}`} className="btn-pink" style={{ fontSize: 12 }}>
                      <MessageCircle size={14} /> Message
                    </Link>
                    <button
                      id="rate-user-btn"
                      onClick={handleOpenRatingFlow}
                      disabled={loadingActivities}
                      className="btn-primary"
                      style={{ fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    >
                      {loadingActivities
                        ? <div style={{ width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                        : <Star size={14} />
                      }
                      Rate User
                    </button>
                  </>
                )
              }
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 20, background: '#fff', border: '2px solid #000', borderRadius: 4, padding: 6, boxShadow: 'var(--brutal-shadow)' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`brutal-tab ${activeTab === t.key ? 'active' : ''}`}
              style={{ flex: 1, fontSize: 11 }}>
              {t.label}
              {t.count > 0 && (
                <span style={{ marginLeft: 6, background: activeTab === t.key ? '#000' : 'var(--cyber-lime)', color: activeTab === t.key ? 'var(--cyber-lime)' : '#000', border: '1px solid #000', borderRadius: 9999, padding: '0 6px', fontSize: 9 }}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'posts' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {postsCreated?.length > 0
              ? postsCreated.map(p => <PostCard key={p._id} post={{ ...p, creator: profileUser }} />)
              : <div className="brutal-card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '48px 20px' }}>
                  <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>No activities posted yet</p>
                </div>
            }
          </div>
        )}

        {activeTab === 'joined' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activitiesJoined?.length > 0
              ? activitiesJoined.map(p => (
                  <Link key={p._id} to={`/post/${p._id}`} style={{ textDecoration: 'none' }}>
                    <div className="brutal-card" style={{ padding: '14px 18px', transition: 'transform 0.08s, box-shadow 0.08s' }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translate(-2px,-2px)'; e.currentTarget.style.boxShadow = '6px 6px 0 0 #000'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--brutal-shadow)'; }}>
                      <h3 className="font-headline" style={{ fontSize: 15, color: '#000' }}>{p.title}</h3>
                      <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 4 }}>{formatDate(p.dateTime)} · {p.location?.city}</p>
                    </div>
                  </Link>
                ))
              : <div className="brutal-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
                  <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>No activities joined yet</p>
                </div>
            }
          </div>
        )}

        {activeTab === 'ratings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ratings.length > 0
              ? ratings.map(r => (
                  <div key={r._id} className="brutal-card" style={{ padding: '16px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--cyber-lime)', border: '2px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 12 }}>
                        {getDefaultAvatar(r.from?.name)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p className="font-headline" style={{ fontSize: 13 }}>{r.from?.name}</p>
                        <div style={{ display: 'flex', gap: 3, marginTop: 2 }}>
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} size={12} style={{ fill: s <= r.stars ? '#f59e0b' : 'transparent', color: s <= r.stars ? '#f59e0b' : '#d1d5db' }} />
                          ))}
                        </div>
                      </div>
                      <span className="font-label-caps" style={{ fontSize: 9, color: 'var(--on-surface-muted)' }}>{formatDate(r.createdAt)}</span>
                    </div>
                    {r.review && <p style={{ fontSize: 13, color: 'var(--on-surface-muted)', lineHeight: 1.6, paddingLeft: 46 }}>{r.review}</p>}
                    {r.post && <p className="font-label-caps" style={{ fontSize: 9, color: 'var(--on-surface-muted)', marginTop: 4, paddingLeft: 46 }}>For: {r.post.title}</p>}
                  </div>
                ))
              : <div className="brutal-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
                  <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>No ratings yet</p>
                </div>
            }
          </div>
        )}
      </div>

      {/* Activity Picker Modal */}
      <ActivityPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        activities={sharedActivities}
        onSelect={handleActivitySelect}
      />

      {/* Rating Modal */}
      <RatingModal
        isOpen={ratingOpen}
        onClose={() => { setRatingOpen(false); setSelectedActivity(null); }}
        onSubmit={handleRatingSubmit}
        targetName={profileUser?.name}
      />

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};

export default Profile;

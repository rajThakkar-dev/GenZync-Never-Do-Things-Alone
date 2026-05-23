import { Link } from 'react-router-dom';
import { MapPin, Calendar, Users, Clock, Zap } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import { formatDate, formatTime, getDefaultAvatar } from '../utils/constants';

const PostCard = ({ post }) => {
  const { creator, title, description, category, dateTime, location, maxBuddies, currentBuddies, status } = post;
  const spotsLeft = maxBuddies - currentBuddies;
  const isFull = spotsLeft <= 0;
  const isExpired = status === 'expired';

  const statusBg = isExpired ? 'var(--status-error-bg)' : isFull ? 'var(--status-warning-bg)' : 'var(--status-success-bg)';
  const statusColor = isExpired ? 'var(--status-error-text)' : isFull ? 'var(--status-warning-text)' : 'var(--status-success-text)';
  const statusText = isExpired ? 'EXPIRED' : isFull ? 'FULL' : `${spotsLeft} SPOT${spotsLeft !== 1 ? 'S' : ''} LEFT`;

  return (
    <Link to={`/post/${post._id}`} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>
      <div className="brutal-card animate-fade-in-up" style={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'transform 0.08s ease, box-shadow 0.08s ease', cursor: 'pointer' }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translate(-2px,-2px)'; e.currentTarget.style.boxShadow = '6px 6px 0 0 var(--stroke)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--brutal-shadow)'; }}>

        {/* Card header strip */}
        <div style={{ background: 'var(--deep-purple)', borderBottom: '2px solid var(--stroke)', padding: '8px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <CategoryBadge category={category} size="xs" />
          <span className="font-label-caps" style={{ background: statusBg, color: statusColor, border: '1px solid var(--stroke)', borderRadius: 9999, padding: '2px 8px', fontSize: 10 }}>
            {statusText}
          </span>
        </div>

        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h3 className="font-headline" style={{ fontSize: 16, color: 'var(--on-surface)', marginBottom: 6, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical' }}>
            {title}
          </h3>
          <p style={{ color: 'var(--on-surface-muted)', fontSize: 13, lineHeight: 1.5, marginBottom: 12, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {description}
          </p>

          {/* Meta */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} className="font-label-caps" >
              <Calendar size={12} color="var(--electric-blue)" />
              <span style={{ fontSize: 11, color: 'var(--on-surface)' }}>{formatDate(dateTime)}</span>
              <Clock size={12} color="var(--electric-blue)" style={{ marginLeft: 4 }} />
              <span style={{ fontSize: 11, color: 'var(--on-surface)' }}>{formatTime(dateTime)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} className="font-label-caps">
              <MapPin size={12} color="var(--hot-pink-dark)" />
              <span style={{ fontSize: 11, color: 'var(--on-surface)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {location.area ? `${location.area}, ` : ''}{location.city}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={12} color="#14532d" />
              <span className="font-label-caps" style={{ fontSize: 11, color: 'var(--on-surface)' }}>{currentBuddies}/{maxBuddies}</span>
              <div style={{ flex: 1, height: 6, background: 'var(--stroke-light)', border: '1px solid var(--stroke)', borderRadius: 0, overflow: 'hidden' }}>
                <div style={{ height: '100%', background: isFull ? 'var(--hot-pink)' : 'var(--cyber-lime)', width: `${(currentBuddies/maxBuddies)*100}%`, transition: 'width 0.4s ease' }} />
              </div>
            </div>
          </div>

          {/* Creator */}
          <div style={{ paddingTop: 10, borderTop: '2px solid var(--stroke)', display: 'flex', alignItems: 'center', gap: 8 }}>
            {creator?.profilePhoto
              ? <img src={creator.profilePhoto} alt="" style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--stroke)' }} />
              : <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--cyber-lime)', border: '2px solid var(--stroke)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, fontFamily: 'Montserrat' }}>
                  {getDefaultAvatar(creator?.name)}
                </div>
            }
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--on-surface)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{creator?.name}</span>
            {creator?.rating > 0 && (
              <span className="font-label-caps" style={{ fontSize: 10, color: '#000', background: 'var(--cyber-lime)', border: '1px solid var(--stroke)', borderRadius: 9999, padding: '1px 6px' }}>
                ⭐ {creator.rating.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PostCard;

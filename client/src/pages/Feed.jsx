import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Loader2, SlidersHorizontal } from 'lucide-react';
import api from '../utils/api';
import PostCard from '../components/PostCard';
import CategoryBadge from '../components/CategoryBadge';
import { CATEGORIES } from '../utils/constants';
import toast from 'react-hot-toast';

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ city: '', category: '', sort: 'newest', search: '' });
  const [activeCategory, setActiveCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => { fetchPosts(); }, [filters, page]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (filters.city) params.city = filters.city;
      if (filters.category) params.category = filters.category;
      if (filters.sort) params.sort = filters.sort;
      if (filters.search) params.search = filters.search;
      const { data } = await api.get('/posts', { params });
      setPosts(data.posts);
      setPagination(data.pagination);
    } catch { toast.error('Failed to load activities'); }
    finally { setLoading(false); }
  };

  const handleCategoryFilter = (cat) => {
    const newCat = activeCategory === cat ? '' : cat;
    setActiveCategory(newCat);
    setFilters({ ...filters, category: newCat });
    setPage(1);
  };

  return (
    <div style={{ minHeight: '100vh', padding: '0 0 60px' }}>
      {/* Page header */}
      <div style={{ background: 'var(--surface)', borderBottom: '4px solid var(--stroke)', padding: '20px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div>
              <h1 className="font-display" style={{ fontSize: 'clamp(24px,4vw,40px)', textTransform: 'uppercase', color: 'var(--on-surface)' }}>EXPLORE ACTIVITIES</h1>
              <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginTop: 2 }}>Find something fun to do with a buddy</p>
            </div>
            <Link to="/post/create" className="btn-primary">
              <Plus size={16} /> Post Activity
            </Link>
          </div>

          {/* Search + filters */}
          <div className="brutal-card" style={{ padding: 16, background: 'var(--bg)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <div style={{ flex: '1 1 200px', position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--on-surface-muted)' }} />
                <input type="text" placeholder="Search activities..."
                  value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })}
                  onKeyDown={e => e.key === 'Enter' && fetchPosts()}
                  className="input-field" style={{ paddingLeft: 38 }} />
              </div>
              <input type="text" placeholder="City" value={filters.city}
                onChange={e => { setFilters({ ...filters, city: e.target.value }); setPage(1); }}
                className="input-field" style={{ width: 130, flex: '0 1 130px' }} />
              <select value={filters.sort}
                onChange={e => { setFilters({ ...filters, sort: e.target.value }); setPage(1); }}
                className="input-field" style={{ width: 130, flex: '0 1 130px' }}>
                <option value="newest">Newest</option>
                <option value="soonest">Soonest</option>
                <option value="popular">Popular</option>
              </select>
            </div>

            {/* Category pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {CATEGORIES.map(cat => (
                <CategoryBadge key={cat.value} category={cat.value} size="sm"
                  onClick={() => handleCategoryFilter(cat.value)}
                  active={activeCategory === cat.value} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Posts grid */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
            <div style={{ width: 36, height: 36, border: '4px solid var(--stroke)', borderTopColor: 'var(--cyber-lime)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
          </div>
        ) : posts.length === 0 ? (
          <div className="brutal-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <h3 className="font-headline" style={{ fontSize: 20, marginBottom: 8, textTransform: 'uppercase', color: 'var(--on-surface)' }}>No Activities Found</h3>
            <p style={{ color: 'var(--on-surface-muted)', marginBottom: 24 }}>Try different filters or be the first to post!</p>
            <Link to="/post/create" className="btn-primary"><Plus size={16} /> Create Activity</Link>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {posts.map((post, i) => (
                <div key={post._id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.04}s` }}>
                  <PostCard post={post} />
                </div>
              ))}
            </div>

            {pagination.pages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 32 }}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary" style={{ padding: '8px 16px', fontSize: 12 }}>← Prev</button>
                <span className="font-label-caps" style={{ padding: '8px 16px', background: 'var(--surface)', color: 'var(--on-surface)', border: '2px solid var(--stroke)', borderRadius: 4 }}>
                  {page} / {pagination.pages}
                </span>
                <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="btn-secondary" style={{ padding: '8px 16px', fontSize: 12 }}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};

export default Feed;

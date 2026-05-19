// Category configuration with colors and icons
export const CATEGORIES = [
  { value: 'coffee', label: 'Coffee', emoji: '☕', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  { value: 'study', label: 'Study', emoji: '📚', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  { value: 'sports', label: 'Sports', emoji: '⚽', color: 'bg-green-500/20 text-green-300 border-green-500/30' },
  { value: 'art', label: 'Art', emoji: '🎨', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  { value: 'gaming', label: 'Gaming', emoji: '🎮', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
  { value: 'hiking', label: 'Hiking', emoji: '🥾', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  { value: 'movies', label: 'Movies', emoji: '🎬', color: 'bg-red-500/20 text-red-300 border-red-500/30' },
  { value: 'food', label: 'Food', emoji: '🍕', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  { value: 'travel', label: 'Travel', emoji: '✈️', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' },
  { value: 'music', label: 'Music', emoji: '🎵', color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' },
  { value: 'fitness', label: 'Fitness', emoji: '💪', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' },
  { value: 'networking', label: 'Networking', emoji: '🤝', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' },
  { value: 'volunteer', label: 'Volunteer', emoji: '❤️', color: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30' },
  { value: 'other', label: 'Other', emoji: '✨', color: 'bg-slate-500/20 text-slate-300 border-slate-500/30' }
];

export const getCategoryConfig = (value) => {
  return CATEGORIES.find(c => c.value === value) || CATEGORIES[CATEGORIES.length - 1];
};

export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
};

export const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateTime = (dateString) => {
  return `${formatDate(dateString)} at ${formatTime(dateString)}`;
};

export const timeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDate(dateString);
};

export const getDefaultAvatar = (name) => {
  const initials = name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  return initials;
};

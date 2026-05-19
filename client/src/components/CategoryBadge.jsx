import { getCategoryConfig } from '../utils/constants';

const CategoryBadge = ({ category, size = 'sm', onClick, active }) => {
  const config = getCategoryConfig(category);

  const sizeStyles = {
    xs: { fontSize: 10, padding: '2px 8px' },
    sm: { fontSize: 11, padding: '3px 10px' },
    md: { fontSize: 12, padding: '4px 12px' },
    lg: { fontSize: 13, padding: '6px 16px' },
  };

  return (
    <span
      onClick={onClick}
      className="font-label-caps"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        ...sizeStyles[size],
        border: active ? '2px solid var(--electric-blue)' : '2px solid #000',
        borderRadius: 9999,
        background: active ? 'var(--electric-blue)' : '#fff',
        color: active ? '#fff' : '#000',
        boxShadow: active ? '3px 3px 0 0 var(--electric-blue)' : '2px 2px 0 0 #000',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.1s',
        whiteSpace: 'nowrap',
      }}
    >
      <span>{config.emoji}</span>
      <span>{config.label}</span>
    </span>
  );
};

export default CategoryBadge;

import React from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import { Navigation } from 'lucide-react';

// Fix for default marker icon in Leaflet
import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function LocationViewer({ lat, lng, address }) {
  if (!lat || !lng) return null;

  const handleDirections = () => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      <div style={{ height: 250, width: '100%', border: '2px solid var(--stroke)', borderRadius: 4, overflow: 'hidden', zIndex: 0, position: 'relative' }}>
        {typeof window !== 'undefined' && (
          <MapContainer 
            center={[lat, lng]} 
            zoom={15} 
            style={{ height: '100%', width: '100%', zIndex: 1 }}
            scrollWheelZoom={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <Marker position={[lat, lng]} draggable={false} />
          </MapContainer>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--bg)', padding: 12, border: '2px solid var(--stroke)', borderRadius: 4 }}>
        {address && (
          <div className="font-label-caps" style={{ color: 'var(--on-surface)', fontSize: 11, lineHeight: 1.4 }}>
            <span style={{ color: 'var(--on-surface-muted)' }}>ADDRESS:</span> {address}
          </div>
        )}
        <button 
          onClick={handleDirections}
          className="btn-primary"
          style={{ padding: '12px 14px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        >
          <Navigation size={16} />
          Get Directions
        </button>
      </div>
    </div>
  );
}

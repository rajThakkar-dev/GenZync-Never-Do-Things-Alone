import L from 'leaflet';
import { renderToString } from 'react-dom/server';
import { MapPin } from 'lucide-react';

export const customMarkerIcon = new L.DivIcon({
  html: renderToString(<MapPin color="var(--hot-pink-dark)" size={32} />),
  className: 'custom-leaflet-icon',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

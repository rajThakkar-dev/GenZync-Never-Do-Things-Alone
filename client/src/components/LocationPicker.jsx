import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import toast from 'react-hot-toast';
import { Check } from 'lucide-react';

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

// Custom MapEvents component to handle clicks
function MapEvents({ setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });
  return null;
}

// Component to dynamically update map center
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 15);
    }
  }, [center, map]);
  return null;
}

export default function LocationPicker({ onLocationSelect, initialPosition }) {
  const [position, setPosition] = useState(initialPosition || null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [address, setAddress] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  
  const [inputMode, setInputMode] = useState('search'); // 'search' or 'coords'
  const [rawLat, setRawLat] = useState('');
  const [rawLng, setRawLng] = useState('');

  // Debounce logic for search
  useEffect(() => {
    const fetchPlaces = async () => {
      if (!query || query.length < 3) {
        setSuggestions([]);
        return;
      }
      setIsSearching(true);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`);
        const data = await res.json();
        setSuggestions(data);
        setShowDropdown(true);
      } catch (error) {
        console.error("Error fetching location data:", error);
      } finally {
        setIsSearching(false);
      }
    };

    const debounceTimeout = setTimeout(fetchPlaces, 500);
    return () => clearTimeout(debounceTimeout);
  }, [query]);

  // Reverse geocoding when position changes via map click
  useEffect(() => {
    const fetchAddress = async () => {
      if (position) {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.lat}&lon=${position.lng}`);
          const data = await res.json();
          if (data && data.display_name) {
            setAddress(data.display_name);
            setQuery(data.display_name);
          }
        } catch (error) {
          console.error("Error reverse geocoding:", error);
        }
      }
    };
    if (position && !showDropdown) { // Don't reverse geocode if we just selected from dropdown
      fetchAddress();
    }
  }, [position]);

  const handleSuggestionSelect = (place) => {
    const newPos = { lat: parseFloat(place.lat), lng: parseFloat(place.lon) };
    setPosition(newPos);
    setAddress(place.display_name);
    setQuery(place.display_name);
    setSuggestions([]);
    setShowDropdown(false);
    setIsConfirmed(false);
  };

  const handleConfirm = () => {
    if (position && onLocationSelect) {
      onLocationSelect(position.lat, position.lng, address);
      setIsConfirmed(true);
      toast.success('Location pinned! 📌');
    }
  };

  const handleApplyCoords = () => {
    const l = parseFloat(rawLat);
    const g = parseFloat(rawLng);
    if (!isNaN(l) && !isNaN(g)) {
      setPosition({ lat: l, lng: g });
      setIsConfirmed(false);
    } else {
      toast.error('Invalid coordinates');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button 
          type="button" 
          onClick={() => setInputMode('search')}
          className={inputMode === 'search' ? 'btn-primary' : 'btn-secondary'}
          style={{ padding: '8px 12px', fontSize: 12, flex: 1 }}
        >
          Search Address
        </button>
        <button 
          type="button" 
          onClick={() => setInputMode('coords')}
          className={inputMode === 'coords' ? 'btn-primary' : 'btn-secondary'}
          style={{ padding: '8px 12px', fontSize: 12, flex: 1 }}
        >
          Enter Coordinates
        </button>
      </div>

      {inputMode === 'search' ? (
        <div className="relative z-50">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
              setIsConfirmed(false);
            }}
            placeholder="Search for a location..."
            className="input-field"
          />
          {isSearching && (
            <div className="absolute right-3 top-3 text-sm font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>Searching...</div>
          )}
          
          {showDropdown && suggestions.length > 0 && (
            <ul className="absolute top-full left-0 w-full mt-1 max-h-60 overflow-auto z-50" style={{ background: 'var(--surface)', border: '2px solid var(--stroke)', borderRadius: 4, boxShadow: '4px 4px 0 0 var(--stroke)' }}>
              {suggestions.map((place) => (
                <li
                  key={place.place_id}
                  className="px-4 py-2 cursor-pointer text-sm font-medium"
                  style={{ borderBottom: '2px solid var(--stroke)', color: 'var(--on-surface)' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--cyber-lime)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  onClick={() => handleSuggestionSelect(place)}
                >
                  {place.display_name}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8 }}>
          <input 
            type="number" 
            placeholder="Latitude" 
            value={rawLat}
            onChange={e => setRawLat(e.target.value)}
            className="input-field"
            style={{ flex: 1 }}
          />
          <input 
            type="number" 
            placeholder="Longitude" 
            value={rawLng}
            onChange={e => setRawLng(e.target.value)}
            className="input-field"
            style={{ flex: 1 }}
          />
          <button 
            type="button" 
            onClick={handleApplyCoords}
            className="btn-primary font-label-caps"
            style={{ padding: '0 16px', fontSize: 11 }}
          >
            Apply
          </button>
        </div>
      )}

      <div style={{ height: 250, width: '100%', border: '2px solid var(--stroke)', borderRadius: 4, overflow: 'hidden', zIndex: 0, position: 'relative' }}>
        {typeof window !== 'undefined' && (
          <MapContainer 
            center={position || [20.5937, 78.9629]} 
            zoom={position ? 15 : 4} 
            style={{ height: '100%', width: '100%', zIndex: 1 }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <MapEvents setPosition={(pos) => { setPosition(pos); setIsConfirmed(false); }} />
            {position && (
              <>
                <MapUpdater center={position} />
                <Marker 
                  position={position} 
                  draggable={true}
                  eventHandlers={{
                    dragend: (e) => {
                      const marker = e.target;
                      setPosition(marker.getLatLng());
                      setShowDropdown(false);
                      setIsConfirmed(false);
                    },
                  }}
                />
              </>
            )}
          </MapContainer>
        )}
      </div>

      {position && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--bg)', padding: 12, border: '2px solid var(--stroke)', borderRadius: 4 }}>
          <div className="font-label-caps" style={{ color: 'var(--on-surface)', fontSize: 11 }}>
            <span style={{ color: 'var(--on-surface-muted)' }}>ADDRESS:</span> {address || 'Loading...'}
          </div>
          <div className="font-label-caps" style={{ color: 'var(--on-surface-muted)', fontSize: 10 }}>
            COORDINATES: {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
          </div>
          <button 
            type="button"
            onClick={handleConfirm}
            className={isConfirmed ? "btn-secondary" : "btn-primary"}
            style={{ padding: '10px 14px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 4 }}
          >
            {isConfirmed ? <><Check size={16} /> Location Confirmed</> : 'Confirm Location'}
          </button>
        </div>
      )}
    </div>
  );
}

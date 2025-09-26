import React from 'react';

interface ControlsProps {
  season: string;
  onSeasonChange: (season: 'spring' | 'summer' | 'autumn' | 'winter') => void;
  onLocationClick: (lat: number, lng: number, name: string) => void;
}

const demoLocations = [
  { lat: 35.6762, lng: 139.6503, name: "Tokyo - Cherry Blossoms" },
  { lat: 52.3676, lng: 4.9041, name: "Amsterdam - Tulips" },
  { lat: 34.0522, lng: -118.2437, name: "California - Poppy Super Bloom" },
  { lat: -33.8688, lng: 151.2093, name: "Sydney - Jacaranda" },
  { lat: 48.8566, lng: 2.3522, name: "Paris - Spring Blooms" }
];

export function Controls({ season, onSeasonChange, onLocationClick }: ControlsProps) {
  return (
    <div className="controls">
      <div className="control-group">
        <h3>🌍 Season View</h3>
        <div className="control-buttons">
          {(['spring', 'summer', 'autumn', 'winter'] as const).map((s) => (
            <button
              key={s}
              className={`control-btn ${season === s ? 'active' : ''}`}
              onClick={() => onSeasonChange(s)}
            >
              {s === 'spring' && '🌸'}
              {s === 'summer' && '☀️'}
              {s === 'autumn' && '🍂'}
              {s === 'winter' && '❄️'}
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="control-group">
        <h3>🎯 Popular Bloom Locations</h3>
        <div className="control-buttons">
          {demoLocations.map((location, index) => (
            <button
              key={index}
              className="control-btn demo-btn"
              onClick={() => onLocationClick(location.lat, location.lng, location.name)}
              title={location.name}
            >
              {location.name.split(' - ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="control-group">
        <h3>ℹ️ How to Use</h3>
        <p style={{ fontSize: '12px', opacity: 0.7, lineHeight: '1.4' }}>
          • Click on glowing bloom points or anywhere on Earth
          <br />
          • Use mouse to rotate smoothly (drag)
          <br />
          • Scroll to zoom in/out
          <br />
          • Click demo locations for quick analysis
        </p>
      </div>
    </div>
  );
}
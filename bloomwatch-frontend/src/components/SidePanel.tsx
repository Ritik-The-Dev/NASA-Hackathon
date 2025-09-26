import { BloomData } from '../service/bloomService';

interface SidePanelProps {
  location: { lat: number; lng: number; name?: string } | null;
  bloomData: BloomData | null;
  loading: boolean;
  onClose: () => void;
}

export function SidePanel({ location, bloomData, loading, onClose }: SidePanelProps) {
  if (!location) return null;

  return (
    <div className="side-panel">
      <div className="panel-header">
        <h2 style={{color:'black'}}>🌺 Bloom Analysis</h2>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>
      
      <div className="panel-content">
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Analyzing satellite data...</p>
          </div>
        ) : bloomData ? (
          <>
            <div className="data-card">
              <div className="location-name">{location.name || 'Selected Location'}</div>
              <div className="coordinates">
                Lat: {location.lat.toFixed(4)}°, Lng: {location.lng.toFixed(4)}°
              </div>
              <p style={{ fontSize: '12px', opacity: 0.6, marginTop: '8px' }}>
                Source: {bloomData.isRealData ? 'NASA Satellite' : 'Simulated Data'}
              </p>
            </div>

            <div className="data-card bloom-intensity">
              <h3>🌸 Bloom Intensity</h3>
              <div className="meter">
                <div 
                  className="meter-fill" 
                  style={{ width: `${bloomData.bloomIntensity * 100}%` }}
                />
              </div>
              <div className="stats">
                <span>Low</span>
                <span style={{ fontWeight: 'bold', color: '#ffa726' }}>
                  {Math.round(bloomData.bloomIntensity * 100)}% Intensity
                </span>
                <span>High</span>
              </div>
            </div>

            <div className="data-card vegetation-health">
              <h3>🌿 Vegetation Health</h3>
              <div className="meter">
                <div 
                  className="meter-fill" 
                  style={{ width: `${bloomData.vegetationIndex * 100}%` }}
                />
              </div>
              <div className="stats">
                <span>Poor</span>
                <span style={{ fontWeight: 'bold', color: '#68d391' }}>
                  NDVI: {bloomData.vegetationIndex.toFixed(3)}
                </span>
                <span>Excellent</span>
              </div>
            </div>

            {bloomData.species && bloomData.species.length > 0 && (
              <div className="data-card">
                <h3>🌼 Detected Species</h3>
                <div className="species-list">
                  {bloomData.species.map((species, index) => (
                    <span key={index} className="species-tag">{species}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="data-card">
              <h3>📊 Analysis Details</h3>
              <p style={{ opacity: 0.8, lineHeight: '1.5', fontSize: '14px' }}>
                <strong>Confidence Level:</strong> {Math.round(bloomData.confidence * 100)}%
                <br />
                <strong>Last Updated:</strong> {new Date(bloomData.lastUpdated).toLocaleString()}
                <br />
                <strong>Seasonal Impact:</strong> High
              </p>
            </div>

            <div className="data-card">
              <h3>💡 Recommendations</h3>
              <p style={{ opacity: 0.8, lineHeight: '1.5', fontSize: '14px' }}>
                • Ideal time for pollination monitoring
                <br />
                • Consider ground verification for accuracy
                <br />
                • Perfect conditions for photographic documentation
                <br />
                • Pollinators are likely active in this area
              </p>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { BloomGlobe } from './components/BloomGlobe';
import { SidePanel } from './components/SidePanel';
import { Controls } from './components/Controls';
import { BloomData } from './service/bloomService';
import './App.css';
import GlobeView from './components/GlobeView';

function App() {
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number; name?: string } | null>(null);
  const [bloomData, setBloomData] = useState<BloomData | null>(null);
  const [loading, setLoading] = useState(false);
  const [season, setSeason] = useState<'spring' | 'summer' | 'autumn' | 'winter'>('spring');
  const [showSidePanel, setShowSidePanel] = useState(false);

  const handleGlobeClick = (lat: number, lng: number, name?: string) => {
    setSelectedLocation({ lat, lng, name });
    setShowSidePanel(true);
    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      setBloomData({
        latitude: lat,
        longitude: lng,
        bloomIntensity: 0.3 + Math.random() * 0.7,
        vegetationIndex: 0.4 + Math.random() * 0.5,
        confidence: 0.7 + Math.random() * 0.3,
        lastUpdated: new Date().toISOString(),
        isRealData: true,
        species: ['Cherry Blossom', 'Tulip', 'Poppy'].slice(0, 1 + Math.floor(Math.random() * 3)),
        timeline: []
      });
      setLoading(false);
    }, 1000);
  };

  const closeSidePanel = () => {
    setShowSidePanel(false);
    setSelectedLocation(null);
    setBloomData(null);
  };

  return (
    <div className="app">
      <Controls
        season={season}
        onSeasonChange={setSeason}
        onLocationClick={handleGlobeClick}
      />
      <div className="globe-container">
        <GlobeView onLocationClick={handleGlobeClick} />
      </div>
      {showSidePanel && (
        <SidePanel
          location={selectedLocation}
          bloomData={bloomData}
          loading={loading}
          onClose={closeSidePanel}
        />
      )}
    </div>
  );
}

export default App;
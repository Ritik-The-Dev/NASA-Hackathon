import { useRef, useEffect, useState } from "react";
import Globe from "react-globe.gl";
import axios from "axios";
import { BloomService } from "../service/bloomService";

interface GlobeViewProps {
  onLocationClick: (lat: number, lng: number, name?: string) => void;
}

interface BloomHotSpot {
  lat: number;
  lng: number;
  name: string;
}

export default function GlobeView({ onLocationClick }: GlobeViewProps) {
  const globeRef = useRef<any>();
  const [bloomHotspots, setBloomHotspots] = useState<BloomHotSpot[]>([]);

  // Fetch hotspots from backend API
  useEffect(() => {
    const fetchHotspots = async () => {
      try {
        const service = new BloomService();
        const hotspots = await service.getGlobalHotspots(); // Use your service
        setBloomHotspots(hotspots); // Expected: [{ lat, lng, name }, ...]
      } catch (err) {
        console.error("Failed to fetch bloom hotspots:", err);
      }
    };

    fetchHotspots();
  }, []);

  // Globe initialization
  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = true;
      globeRef.current.controls().autoRotateSpeed = 0.5;
      globeRef.current.pointOfView({ lat: 20, lng: 0, altitude: 2 }, 2000);
    }
  }, []);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Globe
        ref={globeRef}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"

        // 🌍 Hotspots from API
        labelsData={bloomHotspots}
        labelText="name"
        labelSize={1.2}
        labelDotRadius={0.4}
        labelColor={() => "rgba(255, 165, 0, 0.9)"}
        onLabelClick={(label: any) =>
          onLocationClick(label.lat, label.lng, label.name)
        }

        // 🌍 Click anywhere on globe
        onGlobeClick={({ lat, lng }: { lat: number; lng: number }) =>
          onLocationClick(lat, lng, "Custom Location")
        }
      />
    </div>
  );
}

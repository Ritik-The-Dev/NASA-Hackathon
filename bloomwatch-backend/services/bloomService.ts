import axios from "axios";

export interface BloomData {
  latitude: number;
  longitude: number;
  bloomIntensity: number;
  vegetationIndex: number;
  confidence: number;
  lastUpdated: string;
  isRealData: boolean;
  species?: string[];
  timeline?: BloomTimeline[];
}

export interface BloomTimeline {
  date: string;
  intensity: number;
  vegetationIndex: number;
}

export interface BloomHotSpot {
  lat: number;
  lng: number;
  name: string;
  intensity: number;
}

export class BloomService {
  private readonly NASA_BASE_URL =
    "https://power.larc.nasa.gov/api/temporal/daily/point";

  // Generate global hotspots across the globe (grid-based or random)
  async getGlobalHotspots(): Promise<BloomHotSpot[]> {
    const hotspots: BloomHotSpot[] = [];
    const latStep = 10; // every 10 degrees
    const lngStep = 10;

    for (let lat = -90; lat <= 90; lat += latStep) {
      for (let lng = -180; lng <= 180; lng += lngStep) {
        // Simple heuristic for bloom probability (mock NDVI)
        const ndvi = Math.random(); // Replace with cached NASA data if available
        if (ndvi > 0.4) {
          hotspots.push({
            lat,
            lng,
            // name: `Bloom at ${lat.toFixed(1)},${lng.toFixed(1)}`,
            name: ``,
            intensity: ndvi,
          });
        }
      }
    }

    return hotspots;
  }

  // Fetch NASA NDVI & generate bloom data for a specific lat/lng
  async getBloomData(lat: number, lng: number): Promise<BloomData> {
    try {
      const params = {
        parameters: "T2M", // CHANGED FROM 'CLOUD_COVER' TO 'NDVI'
        latitude: lat,
        longitude: lng,
        start: this.getCurrentYearStart(),
        end: this.getCurrentYearEnd(),
        community: "AG",
        format: "JSON",
      };

      const response = await axios.get(this.NASA_BASE_URL, { params });

      const t2mData = response.data.properties.parameter.T2M;
      const recentValues = Object.values(t2mData).slice(-30) as number[];
      const avgT2M =
        recentValues.reduce((a, b) => a + b, 0) / recentValues.length;
      const bloomIntensity = this.calculateBloomProbability(avgT2M); // Update this to use T2M
      const numValid = recentValues.filter(v => v !== -999 && v !== null).length;
      const confidence = Math.min(1, numValid / 30); // 0 to 1 based on data completeness
      return {
        latitude: lat,
        longitude: lng,
        bloomIntensity,
        vegetationIndex: avgT2M,
        confidence: confidence,
        lastUpdated: new Date().toISOString(),
        isRealData: true,
        species: this.predictSpecies(lat, lng, new Date().getMonth()),
        timeline: this.generateTimeline(avgT2M),
      };
    } catch (error) {
      console.error("NASA API failed, returning fallback data:", error);
      return this.getFallbackBloomData(lat, lng);
    }
  }

  // Fallback for when NASA API fails
  private getFallbackBloomData(lat: number, lng: number): BloomData {
    const baseNdvi = 0.5 + Math.random() * 0.3;

    return {
      latitude: lat,
      longitude: lng,
      bloomIntensity: this.calculateBloomProbability(baseNdvi),
      vegetationIndex: baseNdvi,
      confidence: 0.7 + Math.random() * 0.2,
      lastUpdated: new Date().toISOString(),
      isRealData: false,
      species: this.predictSpecies(lat, lng, new Date().getMonth()),
      timeline: this.generateTimeline(baseNdvi),
    };
  }

  private calculateBloomProbability(ndvi: number): number {
    return Math.min(1, Math.max(0, (ndvi - 0.3) * 2));
  }

  private predictSpecies(lat: number, lng: number, month: number): string[] {
    const speciesByRegion = [
      "Cherry Blossom",
      "Tulip",
      "Poppy",
      "Sunflower",
      "Lavender",
      "Orchid",
      "Rose",
      "Daisy",
      "Lily",
      "Jasmine",
    ];
    const baseIndex = Math.abs(Math.floor(lat + lng)) % speciesByRegion.length;
    return [
      speciesByRegion[baseIndex],
      speciesByRegion[(baseIndex + 3) % speciesByRegion.length],
    ];
  }

  private generateTimeline(baseNdvi: number): BloomTimeline[] {
    const timeline: BloomTimeline[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i * 10);

      timeline.push({
        date: date.toISOString().split("T")[0],
        intensity: baseNdvi * (0.8 + Math.random() * 0.4),
        vegetationIndex: baseNdvi * (0.9 + Math.random() * 0.2),
      });
    }

    return timeline;
  }

  private getCurrentYearStart(): string {
    const year = new Date().getFullYear();
    return `${year}0101`;
  }

  private getCurrentYearEnd(): string {
    const year = new Date().getFullYear();
    return `${year}1231`;
  }
}

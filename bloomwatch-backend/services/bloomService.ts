import axios from 'axios';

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

export class BloomService {
  private readonly NASA_BASE_URL = 'https://power.larc.nasa.gov/api/temporal/daily/point';
  private readonly MOCK_HOTSPOTS = [
    { lat: 35.6762, lng: 139.6503, name: "Tokyo Cherry Blossoms", intensity: 0.9 },
    { lat: 52.3676, lng: 4.9041, name: "Netherlands Tulips", intensity: 0.8 },
    { lat: 34.0522, lng: -118.2437, name: "California Poppy Super Bloom", intensity: 0.95 },
    { lat: -33.8688, lng: 151.2093, name: "Sydney Jacaranda", intensity: 0.7 },
    { lat: 48.8566, lng: 2.3522, name: "Paris Spring Blooms", intensity: 0.75 }
  ];

  async getBloomData(lat: number, lng: number): Promise<BloomData> {
    try {
      // Try to get real NASA data first
      const realData = await this.getNasaVegetationData(lat, lng);
      return realData;
    } catch (error) {
      console.log('Falling back to mock data:', error);
      return this.getMockBloomData(lat, lng);
    }
  }

  private async getNasaVegetationData(lat: number, lng: number): Promise<BloomData> {
    // NASA POWER API for vegetation data
    const params = {
      parameters: 'NDVI,CLOUD_COVER',
      latitude: lat,
      longitude: lng,
      start: '20240101',
      end: '20241231',
      community: 'RE',
      format: 'JSON'
    };

    const response = await axios.get(this.NASA_BASE_URL, { params });
    
    // Calculate bloom intensity from NDVI data
    const ndviData = response.data.properties.parameter.NDVI;
    const recentValues = Object.values(ndviData).slice(-30) as number[];
    const avgNdvi = recentValues.reduce((a, b) => a + b, 0) / recentValues.length;
    
    const bloomIntensity = this.calculateBloomProbability(avgNdvi);
    
    return {
      latitude: lat,
      longitude: lng,
      bloomIntensity,
      vegetationIndex: avgNdvi,
      confidence: 0.85,
      lastUpdated: new Date().toISOString(),
      isRealData: true,
      species: this.predictSpecies(lat, lng, new Date().getMonth()),
      timeline: this.generateTimeline(avgNdvi)
    };
  }

  private getMockBloomData(lat: number, lng: number): BloomData {
    // Find nearest hotspot or generate random data
    const nearestHotspot = this.findNearestHotspot(lat, lng);
    const baseIntensity = nearestHotspot ? nearestHotspot.intensity : Math.random() * 0.5 + 0.3;
    
    return {
      latitude: lat,
      longitude: lng,
      bloomIntensity: baseIntensity + (Math.random() * 0.2 - 0.1),
      vegetationIndex: 0.4 + Math.random() * 0.4,
      confidence: 0.7 + Math.random() * 0.25,
      lastUpdated: new Date().toISOString(),
      isRealData: false,
      species: this.predictSpecies(lat, lng, new Date().getMonth()),
      timeline: this.generateTimeline(0.6)
    };
  }

  async getGlobalHotspots() {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return this.MOCK_HOTSPOTS;
  }

  async detectBloomEvents(lat: number, lng: number, radius: number) {
    // Simulate bloom detection analysis
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return {
      coordinates: { lat, lng },
      radius,
      bloomDetected: Math.random() > 0.3,
      confidence: Math.random() * 0.5 + 0.5,
      affectedArea: Math.random() * 100 + 50,
      recommendation: this.getBloomRecommendation(lat, lng)
    };
  }

  private calculateBloomProbability(ndvi: number): number {
    // Simple heuristic for bloom probability
    return Math.min(1, Math.max(0, (ndvi - 0.3) * 2));
  }

  private predictSpecies(lat: number, lng: number, month: number): string[] {
    const speciesByRegion = [
      'Cherry Blossom', 'Tulip', 'Poppy', 'Sunflower', 'Lavender',
      'Orchid', 'Rose', 'Daisy', 'Lily', 'Jasmine'
    ];
    
    // Simple region-based species prediction
    const baseIndex = Math.abs(lat + lng) % speciesByRegion.length;
    return [speciesByRegion[baseIndex], speciesByRegion[(baseIndex + 3) % speciesByRegion.length]];
  }

  private generateTimeline(baseNdvi: number): BloomTimeline[] {
    const timeline: BloomTimeline[] = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i * 10);
      
      timeline.push({
        date: date.toISOString().split('T')[0],
        intensity: baseNdvi * (0.8 + Math.random() * 0.4),
        vegetationIndex: baseNdvi * (0.9 + Math.random() * 0.2)
      });
    }
    
    return timeline;
  }

  private findNearestHotspot(lat: number, lng: number) {
    return this.MOCK_HOTSPOTS.reduce((nearest, hotspot) => {
      const distance = Math.sqrt(Math.pow(hotspot.lat - lat, 2) + Math.pow(hotspot.lng - lng, 2));
      return distance < 10 ? hotspot : nearest;
    }, null as typeof this.MOCK_HOTSPOTS[0] | null);
  }

  private getBloomRecommendation(lat: number, lng: number): string {
    const recommendations = [
      "Ideal conditions for pollination activities",
      "Monitor bloom progression over next 2 weeks",
      "Consider ground verification for accuracy",
      "Perfect timing for photographic documentation",
      "Pollinators are likely active in this area"
    ];
    return recommendations[Math.floor(Math.random() * recommendations.length)];
  }
}
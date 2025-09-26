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
  private baseURL = '/api';

  async getBloomData(lat: number, lng: number): Promise<BloomData> {
    const response = await axios.get(`${this.baseURL}/bloom-data/${lat}/${lng}`);
    return response.data;
  }

  async getGlobalHotspots() {
    const response = await axios.get(`${this.baseURL}/bloom-hotspots`);
    return response.data;
  }

  async detectBloomEvents(lat: number, lng: number, radius: number = 50) {
    const response = await axios.post(`${this.baseURL}/detect-bloom`, {
      coordinates: { lat, lng },
      radius
    });
    return response.data;
  }
}
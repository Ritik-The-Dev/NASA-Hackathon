import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios'; // Make sure to install: npm install node-fetch
import { BloomService } from './services/bloomService';

dotenv.config()
const app = express();
const port = process.env.PORT || 5000;

app.use(cors())
app.use(express.json());
const bloomService = new BloomService();

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', message: 'BloomWatch API is running!' });
});

// Get bloom data for specific coordinates
app.get('/api/bloom-data/:lat/:lng', async (req, res) => {
  try {
    const lat = parseFloat(req.params.lat);
    const lng = parseFloat(req.params.lng);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }

    const bloomData = await bloomService.getBloomData(lat, lng);
    res.json(bloomData);
  } catch (error) {
    console.error('Error fetching bloom data:', error);
    res.status(500).json({
      error: 'Failed to fetch bloom data',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Get global bloom hotspots
app.get('/api/bloom-hotspots', async (_req, res) => {
  try {
    const hotspots = await bloomService.getGlobalHotspots();
    res.json(hotspots);
  } catch (error) {
    console.error('Error fetching bloom hotspots:', error);
    res.status(500).json({ error: 'Failed to fetch bloom hotspots' });
  }
});

// Detect bloom events in an area
app.post('/api/detect-bloom', async (req, res) => {
  try {
    const { coordinates, radius = 50 } = req.body;

    if (!coordinates || typeof coordinates.lat !== 'number' || typeof coordinates.lng !== 'number') {
      return res.status(400).json({ error: 'Coordinates required' });
    }

    const result = {}; // await bloomService.detectBloomEvents(coordinates.lat, coordinates.lng, radius);
    res.json(result);
  } catch (error) {
    console.error('Error detecting bloom events:', error);
    res.status(500).json({ error: 'Bloom detection failed' });
  }
});

// -------------------- NEW ENDPOINT --------------------
// Get bloom points for a specific country
app.get('/api/bloom-by-country/:countryCode', async (req, res) => {
  try {
    const countryCode = req.params.countryCode.toUpperCase();

    const NASA_API_KEY = process.env.NASA_API_KEY;
    if (!NASA_API_KEY) {
      return res.status(500).json({ error: 'NASA API Key not set' });
    }

    const url = `https://firms.modaps.eosdis.nasa.gov/api/country/${countryCode}/?MAP_KEY=${NASA_API_KEY}`;

    const response:any = await axios.get(url);
    if (!response.ok) {
      return res.status(response.status).json({ error: 'Failed to fetch data from NASA FIRMS' });
    }

    const data = await response.json();

    // Extract only lat and long
    const bloomPoints = data.features.map((fire: any) => ({
      lat: fire.geometry.coordinates[1],
      lng: fire.geometry.coordinates[0],
      brightness: fire.properties.brightness,
      date: fire.properties.acq_date,
    }));

    res.json({ country: countryCode, bloomPoints });
  } catch (error) {
    console.error('Error fetching bloom points by country:', error);
    res.status(500).json({ error: 'Failed to fetch bloom points', details: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// Start server
app.listen(port, () => {
  console.log(`🚀 BloomWatch backend running on port ${port}`);
});

import express from 'express';
import cors from 'cors';
import { BloomService } from './services/bloomService';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const bloomService = new BloomService();

// Health check endpoint
app.get('/api/health', (req, res) => {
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
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get global bloom hotspots
app.get('/api/bloom-hotspots', async (req, res) => {
  try {
    const hotspots = await bloomService.getGlobalHotspots();
    res.json(hotspots);
  } catch (error) {
    console.error('Error fetching hotspots:', error);
    res.status(500).json({ error: 'Failed to fetch bloom hotspots' });
  }
});

// Detect bloom events in area
app.post('/api/detect-bloom', async (req, res) => {
  try {
    const { coordinates, radius = 50 } = req.body;
    
    if (!coordinates || !coordinates.lat || !coordinates.lng) {
      return res.status(400).json({ error: 'Coordinates required' });
    }

    const result = await bloomService.detectBloomEvents(
      coordinates.lat,
      coordinates.lng,
      radius
    );
    
    res.json(result);
  } catch (error) {
    console.error('Error detecting bloom:', error);
    res.status(500).json({ error: 'Bloom detection failed' });
  }
});

app.listen(port, () => {
  console.log(`🚀 BloomWatch backend running on port ${port}`);
});
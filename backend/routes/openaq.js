// routes/openaq.js
import express from 'express';
import axios from 'axios';

const router = express.Router();

// GET /api/pm?lat=...&lon=...
router.get('/', async (req, res) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ error: 'Latitude and longitude are required: ?lat=...&lon=...' });
  }

  try {
    // Step 1: search for locations near the lat,lon
    const locSearch = await axios.get('https://api.openaq.org/v3/locations', {
      params: {
        // we can use a bounding box or proximity filter
        coordinates: `${lat},${lon}`,
        parameter: ['pm25', 'pm10'],
        radius: 10000,  // e.g. 10 km
        limit: 10
      },
      headers: {
        'Accept': 'application/json',
        'X-API-Key': process.env.OPENAQ_API_KEY // if required
      }
    });

    const locations = locSearch.data.results;

    if (!locations || locations.length === 0) {
      return res.json({ locationCount: 0, measurements: [] });
    }

    // Step 2: For each location, fetch its latest measurements
    const measurementPromises = locations.map(loc =>
      axios.get(`https://api.openaq.org/v3/locations/${loc.id}/latest`, {
        params: {
          limit: 10  // max number of measurement parameters
        },
        headers: {
          'Accept': 'application/json',
          'X-API-Key': process.env.OPENAQ_API_KEY
        }
      }).then(resp => {
        return {
          location: loc.name,
          id: loc.id,
          coordinates: loc.coordinates,
          results: resp.data.results || resp.data // depending on the shape
        }
      }).catch(err => {
        console.error('Error fetching latest for location', loc.id, err.message);
        return null;
      })
    );

    const measurements = (await Promise.all(measurementPromises))
      .filter(item => item !== null);

    res.json({ count: locations.length, measurements });

  } catch (err) {
    console.error('OpenAQ v3 error:', {
      message: err.message,
      status: err.response?.status,
      data: err.response?.data
    });

    res.status(500).json({
      error: 'Failed to fetch from OpenAQ v3',
      reason: err.response?.data || err.message
    });
  }
});

export default router;

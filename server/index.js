require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;
const API_KEY = process.env.YOUR_OPENWEATHERMAP_API_KEY;

if (!API_KEY) {
  console.warn('Warning: OPENWEATHER_API_KEY not set in env. Add it to .env for full functionality.');
}

app.use(cors());
app.use(express.json());

// Geocoding by city name
app.get('/api/geocode', async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json({ error: 'Missing query parameter q' });
  try {
    const url = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=1&appid=${API_KEY}`;
    const r = await fetch(url);
    const data = await r.json();
    if (!data || data.length === 0) return res.status(404).json({ error: 'Location not found' });
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reverse geocoding (coords -> place name)
app.get('/api/reverse', async (req, res) => {
  const { lat, lon } = req.query;
  if (!lat || !lon) return res.status(400).json({ error: 'Missing lat or lon' });
  try {
    const url = `http://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`;
    const r = await fetch(url);
    const data = await r.json();
    if (!data || data.length === 0) return res.status(404).json({ error: 'Location not found' });
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Weather by coordinates (current + hourly + daily)
app.get('/api/weather', async (req, res) => {
  const { lat, lon } = req.query;
  if (!lat || !lon) return res.status(400).json({ error: 'Missing lat or lon' });
  try {
    const units = req.query.units || 'metric';
    const url = `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&units=${units}&exclude=minutely,alerts&appid=${API_KEY}`;
    const r = await fetch(url);
    if (!r.ok) {
      const errBody = await r.text();
      return res.status(r.status).json({ error: errBody || r.statusText || 'Upstream error' });
    }
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Weather proxy server running on port ${PORT}`);
});

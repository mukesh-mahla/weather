Weather Forecast App

This project has two parts: a Node/Express backend that proxies OpenWeatherMap, and a React (Vite) frontend.

Prerequisites
- Node.js 18+ and npm

Setup
1. Backend
   - Open `server/.env.example`, copy to `server/.env`, and set `OPENWEATHER_API_KEY`.
   - Install and run:

```bash
cd "d:/weather forecast/server"
npm install
npm run start
```

Backend runs on port 4000 by default.

2. Frontend

```bash
cd "d:/weather forecast/client"
npm install
npm run dev
```

The frontend expects the backend at `http://localhost:4000/api`.

Notes
- Sign up at https://openweathermap.org/ to get an API key and paste it into `server/.env`.
- The backend uses the OpenWeatherMap Geocoding and One Call endpoints to provide current, hourly, and daily forecasts.

Next steps
- Add production proxy / CORS config if deploying both together
- Add more UI polish and error handling

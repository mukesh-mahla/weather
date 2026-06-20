import React, { useEffect, useState } from 'react'
import Forecast from './components/Forecast'

const API_BASE = 'http://localhost:4000/api'

export default function App() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [weather, setWeather] = useState(null)
  const [locationName, setLocationName] = useState('')
  const [error, setError] = useState('')
  const [units, setUnits] = useState('metric') // 'metric' or 'imperial'

  useEffect(() => {
    // try to load by geolocation on mount
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        await handleLocation(pos.coords.latitude, pos.coords.longitude)
      }, () => {
        // user denied or unavailable
      })
    }
  }, [units])

  async function fetchWeather(lat, lon) {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE}/weather?lat=${lat}&lon=${lon}&units=${units}`)
      const text = await res.text()
      if (!res.ok) {
        throw new Error(text || `Weather fetch failed (${res.status})`)
      }
      if (!text) throw new Error('Empty weather response')
      let data
      try {
        data = JSON.parse(text)
      } catch (err) {
        throw new Error('Invalid JSON from server')
      }
      setWeather(data)
    } catch (err) {
      console.error(err)
      setError(err.message)
      setWeather(null)
    } finally {
      setLoading(false)
    }
  }

  async function handleLocation(lat, lon){
    // reverse geocode to get a friendly name, then fetch weather
    setLoading(true)
    setError('')
    try {
      const r = await fetch(`${API_BASE}/reverse?lat=${lat}&lon=${lon}`)
      const text = await r.text()
      if (r.ok && text) {
        try {
          const place = JSON.parse(text)
          setLocationName(`${place.name}${place.state?(', '+place.state):''}, ${place.country}`)
        } catch {
          setLocationName(`${lat.toFixed(2)}, ${lon.toFixed(2)}`)
        }
      } else {
        setLocationName(`${lat.toFixed(2)}, ${lon.toFixed(2)}`)
      }
      await fetchWeather(lat, lon)
    } catch (err) {
      console.error(err)
      setError('Failed to get location')
      setLoading(false)
    }
  }

  async function handleSearch(e) {
    e.preventDefault()
    if (!query) return
    setLoading(true)
    setError('')
    try {
      const r = await fetch(`${API_BASE}/geocode?q=${encodeURIComponent(query)}`)
      const text = await r.text()
      if (!r.ok) {
        throw new Error(text || `Location fetch failed (${r.status})`)
      }
      if (!text) throw new Error('Empty geocode response')
      let geo
      try {
        geo = JSON.parse(text)
      } catch {
        throw new Error('Invalid geocode response')
      }
      if (geo && geo.lat && geo.lon) {
        setLocationName(`${geo.name}${geo.state?(', '+geo.state):''}, ${geo.country}`)
        await fetchWeather(geo.lat, geo.lon)
      } else {
        setError('Location not found')
      }
    } catch (err) {
      console.error(err)
      setError(err.message)
      setWeather(null)
    } finally {
      setLoading(false)
    }
  }

  function toggleUnits(){
    setUnits(u => u === 'metric' ? 'imperial' : 'metric')
  }

  const unitSymbol = units === 'metric' ? '°C' : '°F'

  return (
    <div className="app">
      <header>
        <div className="top">
          <h1>Weather Forecast</h1>
          <div className="controls">
            <button className="unit-toggle" onClick={toggleUnits}>Units: {units === 'metric' ? 'Metric' : 'Imperial'}</button>
          </div>
        </div>

        <form onSubmit={handleSearch} className="search">
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Enter city or ZIP" />
          <button type="submit">Search</button>
          <button type="button" onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition((pos) => handleLocation(pos.coords.latitude, pos.coords.longitude))
            }
          }}>Use My Location</button>
        </form>
      </header>

      <main>
        {loading && <p className="muted">Loading...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && weather && (
          <div>
            <h2 className="location">{locationName}</h2>
            <Forecast data={weather} unitSymbol={unitSymbol} />
          </div>
        )}

        {!loading && !weather && !error && (
          <p className="muted">No data. Search for a location or allow location access.</p>
        )}
      </main>

      <footer>
        <small>Data by OpenWeatherMap</small>
      </footer>
    </div>
  )
}

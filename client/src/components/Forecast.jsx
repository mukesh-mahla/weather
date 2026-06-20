import React from "react"

function Hour({h, unitSymbol = '°C'}){
  const date = new Date(h.dt*1000)
  const icon = h?.weather?.[0]?.icon ?? '01d'
  const temp = typeof h?.temp === 'number' ? Math.round(h.temp) + unitSymbol : (h?.temp ?? '—')
  return (
    <div className="hour">
      <div className="time">{date.getHours()}:00</div>
      <img src={`http://openweathermap.org/img/wn/${icon}@2x.png`} alt="" />
      <div className="temp">{temp}</div>
    </div>
  )
}

function Day({d, unitSymbol = '°C'}){
  const date = new Date(d.dt*1000)
  const icon = d?.weather?.[0]?.icon ?? '01d'
  const tmin = typeof d?.temp?.min === 'number' ? Math.round(d.temp.min) + unitSymbol : (d?.temp?.min ?? '—')
  const tmax = typeof d?.temp?.max === 'number' ? Math.round(d.temp.max) + unitSymbol : (d?.temp?.max ?? '—')
  return (
    <div className="day">
      <div className="date">{date.toLocaleDateString()}</div>
      <img src={`http://openweathermap.org/img/wn/${icon}@2x.png`} alt="" />
      <div className="range">{tmin} / {tmax}</div>
    </div>
  )
}

export default function Forecast({data, unitSymbol = '°C'}){
  if (!data || !data.current) {
    return <div className="forecast">No forecast data available</div>
  }

  const { current, hourly = [], daily = [] } = data

  return (
    <div className="forecast">
      <section className="current">
        <h3>Now</h3>
        <div className="current-row">
          <img src={`http://openweathermap.org/img/wn/${current?.weather?.[0]?.icon ?? '01d'}@4x.png`} alt="" />
          <div>
            <div className="temp-large">{typeof current.temp === 'number' ? Math.round(current.temp) + unitSymbol : '—'}</div>
            <div className="desc">{current?.weather?.[0]?.description ?? ''}</div>
            <div>Humidity: {current?.humidity ?? '—'}</div>
            <div>Wind: {current?.wind_speed ?? '—'} m/s</div>
          </div>
        </div>
      </section>

      <section className="hours">
        <h3>Next Hours</h3>
        <div className="hours-row">
          {hourly.slice(0,12).map((h,i)=> <Hour key={i} h={h} unitSymbol={unitSymbol} />)}
        </div>
      </section>

      <section className="days">
        <h3>Next Days</h3>
        <div className="days-row">
          {daily.slice(0,7).map((d,i)=> <Day key={i} d={d} unitSymbol={unitSymbol} />)}
        </div>
      </section>
    </div>
  )
}

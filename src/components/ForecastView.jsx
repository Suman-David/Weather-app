import { useState } from 'react';
import { getTempUnit, getSpeedUnit, formatHourlyTime } from '../weatherApi';

function HourlyScroll({ hourly, units }) {
    const tempUnit = getTempUnit(units);
    if (!hourly || hourly.length === 0) return null;

    return (
        <div style={{ marginTop: '1.5rem' }}>
            <div className="hourly-title">Hourly Breakdown</div>
            <div className="hourly-scroll">
                <div className="hourly-row">
                    {hourly.map((h, idx) => (
                        <div key={idx} className="hourly-card">
                            <div className="hourly-time">{formatHourlyTime(h.time)}</div>
                            {h.weather_icons?.[0] && (
                                <img
                                    className="hourly-icon"
                                    src={h.weather_icons[0]}
                                    alt={h.weather_descriptions?.[0] || ''}
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                            )}
                            <div className="hourly-temp">{h.temperature}{tempUnit}</div>
                            {h.chanceofrain > 0 && (
                                <div className="hourly-precip">💧 {h.chanceofrain}%</div>
                            )}
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                {h.wind_speed} {getSpeedUnit(units)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function ForecastView({ data, units }) {
    const [selectedDay, setSelectedDay] = useState(null);

    if (!data) return null;

    const { location, forecast } = data;
    const tempUnit = getTempUnit(units);

    // forecast can be an object keyed by date
    const forecastEntries = forecast ? Object.entries(forecast) : [];

    if (forecastEntries.length === 0) {
        return (
            <div className="fade-in">
                <div className="section-header">
                    <h2 className="section-title">Weather Forecast</h2>
                    <span className="section-badge badge-forecast">Up to 14 Days</span>
                </div>
                <div className="upgrade-notice">
                    <h3>🔒 Professional Plan Required</h3>
                    <p>Weather forecast data requires a Professional plan or higher. Please upgrade your Weatherstack subscription to access multi-day forecasts.</p>
                </div>
            </div>
        );
    }

    const selectedEntry = selectedDay
        ? forecastEntries.find(([date]) => date === selectedDay)
        : forecastEntries[0];

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="fade-in">
            <div className="section-header">
                <div>
                    <h2 className="section-title">Weather Forecast</h2>
                    {location && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                            📍 {location.name}, {location.country}
                        </div>
                    )}
                </div>
                <span className="section-badge badge-forecast">{forecastEntries.length}-Day Forecast</span>
            </div>

            {/* Day cards */}
            <div className="forecast-days-grid stagger-children">
                {forecastEntries.map(([date, dayData]) => {
                    const dateObj = new Date(date + 'T00:00:00');
                    const dayName = dayNames[dateObj.getDay()];
                    const isSelected = (selectedDay || forecastEntries[0][0]) === date;
                    const firstHourly = dayData.hourly?.[0];

                    return (
                        <div
                            key={date}
                            className={`glass-card forecast-day-card ${isSelected ? 'selected' : ''}`}
                            onClick={() => setSelectedDay(date)}
                        >
                            <div className="forecast-day-name">{dayName}</div>
                            <div className="forecast-date">{date}</div>
                            {firstHourly?.weather_icons?.[0] && (
                                <img
                                    className="forecast-icon"
                                    src={firstHourly.weather_icons[0]}
                                    alt={firstHourly.weather_descriptions?.[0] || ''}
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                            )}
                            <div className="forecast-temp-range">
                                <div className="temp-max">{dayData.maxtemp}{tempUnit}</div>
                                <div className="temp-min">{dayData.mintemp}{tempUnit}</div>
                            </div>
                            <div className="forecast-conditions">
                                {firstHourly?.weather_descriptions?.[0] || '—'}
                            </div>
                            <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '0.72rem', color: 'var(--accent-sky)' }}>
                                    ☁️ {dayData.avgtemp}{tempUnit} avg
                                </span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--accent-amber)' }}>
                                    ☀️ UV {dayData.uv_index}
                                </span>
                            </div>
                            {dayData.astro && (
                                <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                    🌅 {dayData.astro.sunrise} · 🌇 {dayData.astro.sunset}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Selected day detail */}
            {selectedEntry && (
                <div className="glass-card" style={{ padding: '1.75rem' }}>
                    <div className="card-header">
                        📅 Detailed: {selectedEntry[0]} ({dayNames[new Date(selectedEntry[0] + 'T00:00:00').getDay()]})
                    </div>

                    {/* Day summary */}
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                        {[
                            { icon: '🌡️', label: 'Avg Temp', value: `${selectedEntry[1].avgtemp}${tempUnit}` },
                            { icon: '❄️', label: 'Min', value: `${selectedEntry[1].mintemp}${tempUnit}` },
                            { icon: '🔥', label: 'Max', value: `${selectedEntry[1].maxtemp}${tempUnit}` },
                            { icon: '☀️', label: 'Sun Hours', value: `${selectedEntry[1].sunhour}h` },
                            { icon: '❄️', label: 'Total Snow', value: `${selectedEntry[1].totalsnow} mm` },
                            { icon: '🌟', label: 'UV Index', value: selectedEntry[1].uv_index },
                        ].map((item) => (
                            <div key={item.label} className="meta-chip">
                                <span className="meta-chip-icon">{item.icon}</span>
                                <span className="meta-chip-label">{item.label}</span>
                                <span className="meta-chip-value">{item.value}</span>
                            </div>
                        ))}
                    </div>

                    {/* Astro for the day */}
                    {selectedEntry[1].astro && (
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                            {[
                                { icon: '🌅', label: 'Sunrise', value: selectedEntry[1].astro.sunrise },
                                { icon: '🌇', label: 'Sunset', value: selectedEntry[1].astro.sunset },
                                { icon: '🌕', label: 'Moonrise', value: selectedEntry[1].astro.moonrise },
                                { icon: '🌑', label: 'Moonset', value: selectedEntry[1].astro.moonset },
                                { icon: '🌒', label: selectedEntry[1].astro.moon_phase, value: `${selectedEntry[1].astro.moon_illumination}%` },
                            ].map((a) => (
                                <div key={a.label} className="meta-chip">
                                    <span className="meta-chip-icon">{a.icon}</span>
                                    <span className="meta-chip-label">{a.label}</span>
                                    <span className="meta-chip-value">{a.value}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Hourly */}
                    {selectedEntry[1].hourly && (
                        <HourlyScroll hourly={selectedEntry[1].hourly} units={units} />
                    )}
                </div>
            )}
        </div>
    );
}

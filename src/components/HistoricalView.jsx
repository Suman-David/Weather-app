import { getTempUnit, getSpeedUnit, formatHourlyTime } from '../weatherApi';

function HourlyRow({ hourly, units }) {
    const tempUnit = getTempUnit(units);
    const speedUnit = getSpeedUnit(units);
    if (!hourly || hourly.length === 0) return null;

    return (
        <div style={{ marginTop: '1.25rem' }}>
            <div className="hourly-title" style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                ⏱️ Hourly Data
            </div>
            <div className="hourly-scroll">
                <div className="hourly-row">
                    {hourly.map((h, idx) => (
                        <div key={idx} className="hourly-card">
                            <div className="hourly-time">{formatHourlyTime(h.time)}</div>
                            {h.weather_icons?.[0] && (
                                <img
                                    className="hourly-icon"
                                    src={h.weather_icons[0]}
                                    alt=""
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                            )}
                            <div className="hourly-temp">{h.temperature}{tempUnit}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                💨{h.wind_speed}{speedUnit}
                            </div>
                            {h.chanceofrain > 0 && (
                                <div className="hourly-precip">🌧️{h.chanceofrain}%</div>
                            )}
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                {h.weather_descriptions?.[0]?.slice(0, 10)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function HistoricalView({ data, units }) {
    if (!data) return null;

    const { location, historical } = data;
    const tempUnit = getTempUnit(units);
    const speedUnit = getSpeedUnit(units);

    if (!historical || Object.keys(historical).length === 0) {
        return (
            <div className="fade-in">
                <div className="section-header">
                    <h2 className="section-title">Historical Weather</h2>
                    <span className="section-badge badge-historical">Past Data</span>
                </div>
                <div className="upgrade-notice" style={{ borderColor: 'rgba(168, 85, 247, 0.2)', background: 'rgba(168, 85, 247, 0.03)' }}>
                    <h3 style={{ color: 'var(--accent-violet)' }}>🔒 Standard Plan Required</h3>
                    <p>Historical weather data requires a Standard plan or higher. Please upgrade your Weatherstack subscription to access historical data going back to 2015.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div className="section-header">
                <div>
                    <h2 className="section-title">Historical Weather</h2>
                    {location && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                            📍 {location.name}, {location.country}
                        </div>
                    )}
                </div>
                <span className="section-badge badge-historical">{Object.keys(historical).length} Date(s)</span>
            </div>

            <div className="hist-sections">
                {Object.entries(historical).map(([date, dayData]) => (
                    <div key={date} className="glass-card hist-day-card fade-in">
                        <div className="hist-day-header">
                            <div>
                                <div className="hist-date">
                                    📅 {new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                </div>
                            </div>
                            <div className="hist-summary-chips">
                                <div className="meta-chip">
                                    <span className="meta-chip-icon">🔥</span>
                                    <span className="meta-chip-label">Max</span>
                                    <span className="meta-chip-value">{dayData.maxtemp}{tempUnit}</span>
                                </div>
                                <div className="meta-chip">
                                    <span className="meta-chip-icon">❄️</span>
                                    <span className="meta-chip-label">Min</span>
                                    <span className="meta-chip-value">{dayData.mintemp}{tempUnit}</span>
                                </div>
                                <div className="meta-chip">
                                    <span className="meta-chip-icon">🌡️</span>
                                    <span className="meta-chip-label">Avg</span>
                                    <span className="meta-chip-value">{dayData.avgtemp}{tempUnit}</span>
                                </div>
                            </div>
                        </div>

                        {/* Day summary stats */}
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                            {[
                                { icon: '❄️', label: 'Total Snow', value: `${dayData.totalsnow} mm` },
                                { icon: '☀️', label: 'Sun Hours', value: `${dayData.sunhour}h` },
                                { icon: '🌟', label: 'UV Index', value: dayData.uv_index },
                            ].map((item) => (
                                <div key={item.label} className="meta-chip">
                                    <span className="meta-chip-icon">{item.icon}</span>
                                    <span className="meta-chip-label">{item.label}</span>
                                    <span className="meta-chip-value">{item.value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Astronomical data */}
                        {dayData.astro && (
                            <div className="glass-card-sm" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
                                <div className="card-header" style={{ marginBottom: '0.75rem' }}>🌙 Astronomical Data</div>
                                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                                    {[
                                        { icon: '🌅', label: 'Sunrise', value: dayData.astro.sunrise },
                                        { icon: '🌇', label: 'Sunset', value: dayData.astro.sunset },
                                        { icon: '🌕', label: 'Moonrise', value: dayData.astro.moonrise },
                                        { icon: '🌑', label: 'Moonset', value: dayData.astro.moonset },
                                        { icon: '🌒', label: 'Moon Phase', value: dayData.astro.moon_phase },
                                        { icon: '✨', label: 'Illumination', value: `${dayData.astro.moon_illumination}%` },
                                    ].map((a) => (
                                        <div key={a.label} className="meta-chip">
                                            <span className="meta-chip-icon">{a.icon}</span>
                                            <span className="meta-chip-label">{a.label}</span>
                                            <span className="meta-chip-value">{a.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Hourly data */}
                        {dayData.hourly && dayData.hourly.length > 0 && (
                            <HourlyRow hourly={dayData.hourly} units={units} />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

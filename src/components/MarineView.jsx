import { getTempUnit, getSpeedUnit, formatHourlyTime } from '../weatherApi';

function TideLine({ tides }) {
    if (!tides || tides.length === 0) return null;
    return (
        <div>
            <div className="card-header" style={{ marginBottom: '0.75rem' }}>🌊 Tide Forecast</div>
            <div className="tide-timeline">
                {tides.map((tide, idx) => (
                    <div
                        key={idx}
                        className={`tide-event ${tide.tide_type === 'HIGH' ? 'tide-high' : 'tide-low'}`}
                    >
                        <div style={{ fontSize: '0.7rem', opacity: 0.7 }}>
                            {tide.tide_type === 'HIGH' ? '⬆️ High Tide' : '⬇️ Low Tide'}
                        </div>
                        <div className="tide-time">{tide.tideTime}</div>
                        <div className="tide-height">{tide.tideHeight_mt}m</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function MarineHourlyCard({ hour, units }) {
    const tempUnit = getTempUnit(units);
    const speedUnit = getSpeedUnit(units);
    return (
        <div className="hourly-card" style={{ minWidth: '130px' }}>
            <div className="hourly-time">{formatHourlyTime(hour.time)}</div>
            {hour.weather_icons?.[0] && (
                <img
                    className="hourly-icon"
                    src={hour.weather_icons[0]}
                    alt=""
                    onError={(e) => { e.target.style.display = 'none'; }}
                />
            )}
            <div className="hourly-temp">{hour.temperature}{tempUnit}</div>
            <div className="marine-stats-row" style={{ gridTemplateColumns: '1fr', gap: '4px', width: '100%', marginTop: '4px' }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--accent-sky)', textAlign: 'center' }}>
                    🌊 Swell {hour.swell_height}m
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--accent-violet)', textAlign: 'center' }}>
                    🌡️ Water {hour.water_temp}{tempUnit}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                    💨 {hour.wind_speed}{speedUnit}
                </div>
            </div>
        </div>
    );
}

export default function MarineView({ data, units }) {
    if (!data) return null;

    const { forecast } = data;
    const tempUnit = getTempUnit(units);
    const speedUnit = getSpeedUnit(units);

    if (!forecast || (Array.isArray(forecast) && forecast.length === 0)) {
        return (
            <div className="fade-in">
                <div className="section-header">
                    <h2 className="section-title">Marine Weather</h2>
                    <span className="section-badge badge-marine">Ocean Data</span>
                </div>
                <div className="upgrade-notice" style={{ borderColor: 'rgba(56, 189, 248, 0.2)', background: 'rgba(56, 189, 248, 0.03)' }}>
                    <h3 style={{ color: 'var(--accent-sky)' }}>🔒 Standard Plan Required</h3>
                    <p>Marine weather data requires a Standard plan or higher. Please upgrade your Weatherstack subscription to access marine/sailing weather with tide information.</p>
                </div>
            </div>
        );
    }

    // Marine API returns forecast as an array
    const marineData = Array.isArray(forecast) ? forecast : Object.values(forecast);

    return (
        <div className="fade-in">
            <div className="section-header">
                <h2 className="section-title">Marine Weather</h2>
                <span className="section-badge badge-marine">{marineData.length}-Day Marine Forecast</span>
            </div>

            <div className="marine-day-grid">
                {marineData.map((day, dayIdx) => (
                    <div key={dayIdx} className="glass-card marine-day-card fade-in">
                        <div className="marine-day-header">
                            <div>
                                <div style={{ fontFamily: 'var(--font-primary)', fontSize: '1.2rem', fontWeight: '700' }}>
                                    📅 {day.date
                                        ? new Date(day.date + 'T00:00:00').toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                        })
                                        : `Day ${dayIdx + 1}`}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                                <div className="meta-chip">
                                    <span className="meta-chip-icon">🌡️</span>
                                    <span className="meta-chip-label">Avg</span>
                                    <span className="meta-chip-value">{day.avgtemp}{tempUnit}</span>
                                </div>
                                <div className="meta-chip">
                                    <span className="meta-chip-icon">🔥</span>
                                    <span className="meta-chip-label">Max</span>
                                    <span className="meta-chip-value">{day.maxtemp}{tempUnit}</span>
                                </div>
                                <div className="meta-chip">
                                    <span className="meta-chip-icon">❄️</span>
                                    <span className="meta-chip-label">Min</span>
                                    <span className="meta-chip-value">{day.mintemp}{tempUnit}</span>
                                </div>
                            </div>
                        </div>

                        {/* Astro */}
                        {day.astro && (
                            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                                {[
                                    { icon: '🌅', label: 'Sunrise', value: day.astro.sunrise },
                                    { icon: '🌇', label: 'Sunset', value: day.astro.sunset },
                                    { icon: '🌒', label: day.astro.moon_phase, value: `${day.astro.moon_illumination}% lit` },
                                ].map((a) => (
                                    <div key={a.label} className="meta-chip">
                                        <span className="meta-chip-icon">{a.icon}</span>
                                        <span className="meta-chip-label">{a.label}</span>
                                        <span className="meta-chip-value">{a.value}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* UV */}
                        {day.uv_index !== undefined && (
                            <div className="meta-chip" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
                                <span className="meta-chip-icon">🌟</span>
                                <span className="meta-chip-label">UV Index</span>
                                <span className="meta-chip-value">{day.uv_index}</span>
                            </div>
                        )}

                        {/* Tides */}
                        {day.tides && day.tides.length > 0 && (
                            <div style={{ marginBottom: '1.25rem' }}>
                                <TideLine tides={day.tides} />
                            </div>
                        )}

                        {/* Hourly marine */}
                        {day.hourly && day.hourly.length > 0 && (
                            <div>
                                <div className="card-header" style={{ marginBottom: '0.75rem' }}>⏱️ Hourly Marine Conditions</div>
                                <div className="hourly-scroll">
                                    <div className="hourly-row">
                                        {day.hourly.map((h, idx) => (
                                            <MarineHourlyCard key={idx} hour={h} units={units} />
                                        ))}
                                    </div>
                                </div>

                                {/* Marine aggregate for first hour to show fields */}
                                {day.hourly[0] && (
                                    <div style={{ marginTop: '1rem' }}>
                                        <div className="card-header" style={{ marginBottom: '0.75rem' }}>🌊 Marine Parameters (12:00 AM)</div>
                                        <div className="marine-stats-row">
                                            {[
                                                { icon: '🌊', label: 'Sig Height', value: `${day.hourly[0].sig_height_m}m` },
                                                { icon: '🏄', label: 'Swell Height', value: `${day.hourly[0].swell_height}m` },
                                                { icon: '🧭', label: 'Swell Dir', value: day.hourly[0].swell_dir_16_point },
                                                { icon: '⏱️', label: 'Swell Period', value: `${day.hourly[0].swell_period_secs}s` },
                                                { icon: '🌡️', label: 'Water Temp', value: `${day.hourly[0].water_temp}${tempUnit}` },
                                                { icon: '💧', label: 'Humidity', value: `${day.hourly[0].humidity}%` },
                                                { icon: '☁️', label: 'Cloud Cover', value: `${day.hourly[0].cloudcover}%` },
                                                { icon: '🌬️', label: 'Pressure', value: `${day.hourly[0].pressure}hPa` },
                                            ].map((item) => (
                                                <div key={item.label} className="marine-stat-item">
                                                    <div className="marine-stat-icon">{item.icon}</div>
                                                    <div className="marine-stat-label">{item.label}</div>
                                                    <div className="marine-stat-value">{item.value}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

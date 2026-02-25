import { getUVLabel, getAQILabel, getWindArrow, getTempUnit, getSpeedUnit } from '../weatherApi';

function StatCard({ icon, label, value, sub, color }) {
    return (
        <div className="glass-card-sm stat-card">
            <div className="stat-icon" style={color ? { color } : {}}>
                {icon}
            </div>
            <div>
                <div className="stat-label">{label}</div>
                <div className="stat-value">{value ?? '—'}</div>
                {sub && <div className="stat-sub">{sub}</div>}
            </div>
        </div>
    );
}

function ProgressBar({ value, max = 100, className }) {
    const pct = Math.min(((parseInt(value) || 0) / max) * 100, 100);
    return (
        <div className="progress-track">
            <div
                className={`progress-fill ${className}`}
                style={{ width: `${pct}%` }}
            />
        </div>
    );
}

function AstroGrid({ astro }) {
    if (!astro) return null;
    const items = [
        { icon: '🌅', label: 'Sunrise', value: astro.sunrise || '—' },
        { icon: '🌇', label: 'Sunset', value: astro.sunset || '—' },
        { icon: '🌕', label: 'Moonrise', value: astro.moonrise || '—' },
        { icon: '🌑', label: 'Moonset', value: astro.moonset || '—' },
    ];
    return (
        <div className="astro-grid">
            {items.map((item) => (
                <div key={item.label} className="astro-item">
                    <span className="astro-icon">{item.icon}</span>
                    <div>
                        <div className="astro-label">{item.label}</div>
                        <div className="astro-value">{item.value}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function CurrentView({ data, units }) {
    if (!data) return null;

    const { location, current } = data;

    // Guard: if current is missing, show error
    if (!current) {
        return (
            <div className="fade-in">
                <div className="glass-card error-card">
                    <div className="error-icon">⚡</div>
                    <div className="error-title">Data Error</div>
                    <div className="error-message">Weather data could not be parsed. Please try again.</div>
                </div>
            </div>
        );
    }

    const tempUnit = getTempUnit(units);
    const speedUnit = getSpeedUnit(units);
    const uvInfo = getUVLabel(current.uv_index);
    const aqiInfo = current.air_quality
        ? getAQILabel(parseInt(current.air_quality['us-epa-index']) || 1)
        : null;

    const windDeg = current.wind_degree || 0;
    const windArrow = getWindArrow(windDeg);

    return (
        <div className="fade-in">
            {/* Section Header */}
            <div className="section-header">
                <h2 className="section-title">Current Conditions</h2>
                <span className="section-badge badge-current">Live · {current.observation_time || '—'}</span>
            </div>

            {/* Hero Card */}
            <div className="glass-card current-hero-card" style={{ marginBottom: '1.25rem' }}>
                <div className="location-info">
                    <div>
                        <div className="location-name">{location?.name || 'Unknown Location'}</div>
                        <div className="location-region">
                            {location?.region}{location?.region && location?.country ? ', ' : ''}{location?.country || ''}
                        </div>
                        <div className="location-coords">
                            {location?.lat !== undefined ? `${location.lat}°N` : ''}{location?.lon !== undefined ? `, ${location.lon}°E` : ''}
                            {location?.utc_offset !== undefined ? ` · UTC${parseFloat(location.utc_offset) >= 0 ? '+' : ''}${location.utc_offset}` : ''}
                        </div>
                    </div>
                    <div className="local-time">
                        <div className="time-display">
                            {location?.localtime?.split(' ')[1] || '—'}
                        </div>
                        <div className="date-display">{location?.localtime?.split(' ')[0] || '—'}</div>
                    </div>
                </div>

                <div className="weather-main">
                    <div className="temp-display">
                        <div className="temp-value">{current.temperature ?? '—'}</div>
                        <div className="temp-unit">{tempUnit}</div>
                    </div>
                    {current.weather_icons?.[0] && (
                        <div className="weather-icon-wrapper">
                            <img
                                className="weather-icon"
                                src={current.weather_icons[0]}
                                alt={current.weather_descriptions?.[0] || 'Weather'}
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                            <div className="weather-desc">{current.weather_descriptions?.[0] || '—'}</div>
                        </div>
                    )}
                </div>

                <div className="weather-meta">
                    <div className="meta-chip">
                        <span className="meta-chip-icon">🌡️</span>
                        <span className="meta-chip-label">Feels like</span>
                        <span className="meta-chip-value">{current.feelslike ?? '—'}{tempUnit}</span>
                    </div>
                    <div className="meta-chip">
                        <span className="meta-chip-icon">💨</span>
                        <span className="meta-chip-label">Wind</span>
                        <span className="meta-chip-value">{current.wind_speed ?? '—'} {speedUnit} {current.wind_dir || ''}</span>
                    </div>
                    <div className="meta-chip">
                        <span className="meta-chip-icon">💧</span>
                        <span className="meta-chip-label">Humidity</span>
                        <span className="meta-chip-value">{current.humidity ?? '—'}%</span>
                    </div>
                    <div className="meta-chip">
                        <span className="meta-chip-icon">☁️</span>
                        <span className="meta-chip-label">Cloud</span>
                        <span className="meta-chip-value">{current.cloudcover ?? '—'}%</span>
                    </div>
                    {aqiInfo && (
                        <div className="meta-chip" style={{ borderColor: aqiInfo.color + '44', background: aqiInfo.bg }}>
                            <span className="meta-chip-icon">🌿</span>
                            <span className="meta-chip-label">AQI</span>
                            <span className="meta-chip-value" style={{ color: aqiInfo.color }}>{aqiInfo.label}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="current-grid">
                {/* Left column - main stats */}
                <div>
                    <div className="card-header">📊 Detailed Metrics</div>
                    <div className="stats-grid stagger-children">
                        <StatCard icon="💧" label="Humidity" value={`${current.humidity ?? '—'}%`} sub={current.humidity != null ? <ProgressBar value={current.humidity} className="humid-fill" /> : null} />
                        <StatCard icon="🌬️" label="Pressure" value={`${current.pressure ?? '—'}`} sub="hPa / mbar" />
                        <StatCard icon="☔" label="Precipitation" value={`${current.precip ?? '—'} mm`} />
                        <StatCard icon="👁️" label="Visibility" value={`${current.visibility ?? '—'} km`} />
                        <StatCard icon="☁️" label="Cloud Cover" value={`${current.cloudcover ?? '—'}%`} sub={current.cloudcover != null ? <ProgressBar value={current.cloudcover} className="cloud-fill" /> : null} />
                        <StatCard
                            icon={windArrow}
                            label="Wind Direction"
                            value={current.wind_dir || '—'}
                            sub={`${windDeg}° · ${current.wind_speed ?? '—'} ${speedUnit}`}
                        />
                        <StatCard
                            icon="☀️"
                            label="UV Index"
                            value={current.uv_index ?? '—'}
                            sub={uvInfo.label}
                            color={uvInfo.color}
                        />
                        {current.is_day !== undefined && (
                            <StatCard
                                icon={current.is_day ? '🌞' : '🌙'}
                                label="Day / Night"
                                value={current.is_day ? 'Daytime' : 'Nighttime'}
                            />
                        )}
                    </div>
                </div>

                {/* Right column - astro + AQI */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                    {/* Astro card */}
                    {current.astro ? (
                        <div className="glass-card" style={{ padding: '1.5rem' }}>
                            <div className="card-header">🌙 Astronomical Data</div>
                            <AstroGrid astro={current.astro} />
                            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                {current.astro.moon_phase && (
                                    <div className="meta-chip">
                                        <span className="meta-chip-icon">🌒</span>
                                        <span className="meta-chip-label">Phase</span>
                                        <span className="meta-chip-value">{current.astro.moon_phase}</span>
                                    </div>
                                )}
                                {current.astro.moon_illumination !== undefined && (
                                    <div className="meta-chip">
                                        <span className="meta-chip-icon">✨</span>
                                        <span className="meta-chip-label">Illumination</span>
                                        <span className="meta-chip-value">{current.astro.moon_illumination}%</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        /* Show a plan notice for astro data since it's not in free plan */
                        <div className="glass-card" style={{ padding: '1.5rem' }}>
                            <div className="card-header">🌙 Astronomical Data</div>
                            <div style={{ marginTop: '0.75rem', padding: '1rem', background: 'rgba(168, 85, 247, 0.08)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(168, 85, 247, 0.2)', fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                                🔒 Astronomical data requires a Standard plan.<br />
                                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>Upgrade your Weatherstack plan to access sunrise, sunset & moon data.</span>
                            </div>
                        </div>
                    )}

                    {/* Air Quality card */}
                    {current.air_quality ? (
                        <div className="glass-card" style={{ padding: '1.5rem' }}>
                            <div className="card-header">🌿 Air Quality Index</div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>US EPA Index</span>
                                    <span
                                        className="section-badge"
                                        style={{
                                            background: aqiInfo?.bg,
                                            color: aqiInfo?.color,
                                            border: `1px solid ${aqiInfo?.color}44`,
                                        }}
                                    >
                                        {aqiInfo?.label}
                                    </span>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                                {[
                                    { key: 'co', label: 'CO', unit: 'μg/m³' },
                                    { key: 'no2', label: 'NO₂', unit: 'μg/m³' },
                                    { key: 'o3', label: 'O₃', unit: 'μg/m³' },
                                    { key: 'so2', label: 'SO₂', unit: 'μg/m³' },
                                    { key: 'pm2_5', label: 'PM2.5', unit: 'μg/m³' },
                                    { key: 'pm10', label: 'PM10', unit: 'μg/m³' },
                                ].map(({ key, label, unit }) => (
                                    current.air_quality[key] != null && (
                                        <div key={key} style={{
                                            padding: '0.5rem',
                                            background: 'var(--glass-bg)',
                                            borderRadius: 'var(--radius-md)',
                                            border: '1px solid var(--glass-border)',
                                            textAlign: 'center',
                                        }}>
                                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>{label}</div>
                                            <div style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '2px' }}>
                                                {parseFloat(current.air_quality[key]).toFixed(1)}
                                            </div>
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{unit}</div>
                                        </div>
                                    )
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="glass-card" style={{ padding: '1.5rem' }}>
                            <div className="card-header">🌿 Air Quality Index</div>
                            <div style={{ marginTop: '0.75rem', padding: '1rem', background: 'rgba(87, 217, 79, 0.08)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(87, 217, 79, 0.2)', fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                                🔒 Air quality data requires a Standard plan.<br />
                                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>Upgrade your Weatherstack plan to access CO, NO₂, O₃ and PM data.</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

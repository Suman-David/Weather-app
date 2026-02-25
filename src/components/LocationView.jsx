export default function LocationView({ data, onSelectLocation }) {
    if (!data) return null;

    const { results } = data;

    if (!results || results.length === 0) {
        return (
            <div className="fade-in">
                <div className="section-header">
                    <h2 className="section-title">Location Lookup</h2>
                    <span className="section-badge badge-location">Autocomplete</span>
                </div>
                <div className="glass-card error-card">
                    <div className="error-icon">🔍</div>
                    <div className="error-title">No Locations Found</div>
                    <div className="error-message">
                        No matching locations were found for your search. Try a different city name, zip code, or coordinates.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div className="section-header">
                <div>
                    <h2 className="section-title">Location Lookup</h2>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Found {results.length} matching location{results.length !== 1 ? 's' : ''}
                    </div>
                </div>
                <span className="section-badge badge-location">🔍 Autocomplete Results</span>
            </div>

            <div className="location-results-grid stagger-children">
                {results.map((loc, idx) => (
                    <div key={idx} className="glass-card location-result-card">
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
                            <div>
                                <div className="location-result-name">
                                    📍 {loc.name}
                                </div>
                                <div className="location-result-country">{loc.country}</div>
                                {loc.region && (
                                    <div className="location-result-region">🏡 {loc.region}</div>
                                )}
                            </div>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                background: 'rgba(255, 201, 71, 0.1)',
                                border: '1px solid rgba(255, 201, 71, 0.2)',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.3rem',
                                flexShrink: 0,
                            }}>
                                🌍
                            </div>
                        </div>

                        {/* Coordinates */}
                        <div className="location-result-coords">
                            <span className="coord-badge">LAT {loc.lat}</span>
                            <span className="coord-badge">LON {loc.lon}</span>
                        </div>

                        {/* Timezone */}
                        {loc.timezone_id && (
                            <div className="location-result-tz">
                                🕐 {loc.timezone_id}
                                {loc.utc_offset && (
                                    <span style={{ marginLeft: '0.5rem', color: 'var(--accent-aurora)', fontWeight: '600' }}>
                                        UTC{parseFloat(loc.utc_offset) >= 0 ? '+' : ''}{loc.utc_offset}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Action buttons */}
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                            <button
                                className="use-location-btn"
                                onClick={() => onSelectLocation && onSelectLocation(`${loc.lat},${loc.lon}`, loc.name)}
                            >
                                🌤️ Get Current Weather
                            </button>
                        </div>

                        {/* Additional details card */}
                        <div style={{
                            marginTop: '0.75rem',
                            padding: '0.75rem',
                            background: 'var(--glass-bg)',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--glass-border)',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '0.5rem',
                        }}>
                            <div style={{ fontSize: '0.75rem' }}>
                                <div style={{ color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Latitude</div>
                                <div style={{ color: 'var(--text-primary)', fontFamily: 'monospace', marginTop: '2px' }}>{loc.lat}°N</div>
                            </div>
                            <div style={{ fontSize: '0.75rem' }}>
                                <div style={{ color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Longitude</div>
                                <div style={{ color: 'var(--text-primary)', fontFamily: 'monospace', marginTop: '2px' }}>{loc.lon}°E</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Info note */}
            <div style={{
                marginTop: '1.5rem',
                padding: '1rem 1.5rem',
                background: 'rgba(56, 189, 248, 0.05)',
                border: '1px solid rgba(56, 189, 248, 0.15)',
                borderRadius: 'var(--radius-xl)',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
            }}>
                <span style={{ fontSize: '1.2rem' }}>💡</span>
                <span>
                    Click <strong style={{ color: 'var(--accent-aurora)' }}>Get Current Weather</strong> on any result to view live conditions for that location.
                    Use lat/lon coordinates for precise marine weather queries.
                </span>
            </div>
        </div>
    );
}

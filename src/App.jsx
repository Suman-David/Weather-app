import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getCurrentWeather,
  getForecast,
  getHistoricalWeather,
  getMarineWeather,
  lookupLocation,
} from './weatherApi';
import CurrentView from './components/CurrentView';
import ForecastView from './components/ForecastView';
import HistoricalView from './components/HistoricalView';
import MarineView from './components/MarineView';
import LocationView from './components/LocationView';

// ========================
// TOAST COMPONENT
// ========================
function Toast({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast-${toast.type}`}
          onClick={() => removeToast(toast.id)}
          style={{ cursor: 'pointer' }}
        >
          {toast.type === 'success' ? '✅' : '⚠️'} {toast.message}
        </div>
      ))}
    </div>
  );
}

// ========================
// NAVBAR COMPONENT
// ========================
const TABS = [
  { id: 'current', label: 'Current', icon: '🌤️' },
  { id: 'forecast', label: 'Forecast', icon: '📅' },
  { id: 'historical', label: 'Historical', icon: '🕰️' },
  { id: 'marine', label: 'Marine', icon: '🌊' },
  { id: 'location', label: 'Location', icon: '📍' },
];

function Navbar({ activeTab, setActiveTab, units, setUnits }) {
  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        {/* Brand */}
        <div className="navbar-brand">
          <div className="brand-icon">🌐</div>
          <div>
            <div className="brand-text">AtmoSphere</div>
            <div className="brand-tagline">Weather Intelligence</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="nav-tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              id={`nav-tab-${tab.id}`}
            >
              <span className="tab-icon">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="nav-controls">
          <div className="units-toggle">
            {[
              { val: 'm', label: '°C' },
              { val: 'f', label: '°F' },
              { val: 's', label: 'K' },
            ].map((u) => (
              <button
                key={u.val}
                className={`unit-btn ${units === u.val ? 'active' : ''}`}
                onClick={() => setUnits(u.val)}
                id={`unit-btn-${u.val}`}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

// ========================
// SEARCH SECTION
// ========================
function SearchSection({
  activeTab,
  searchQuery,
  setSearchQuery,
  onSearch,
  loading,
  suggestions,
  showSuggestions,
  onSelectSuggestion,
  // Forecast/Historical params
  forecastDays,
  setForecastDays,
  historicalDate,
  setHistoricalDate,
  // Marine params
  marineLatitude,
  setMarineLatitude,
  marineLongitude,
  setMarineLongitude,
  // Filter
  filterHourly,
  setFilterHourly,
  filterInterval,
  setFilterInterval,
  marineShowTide,
  setMarineShowTide,
}) {
  const today = new Date().toISOString().split('T')[0];
  const minDate = '2008-07-01';
  const maxDate = today;

  const isMarine = activeTab === 'marine';
  const isHistorical = activeTab === 'historical';
  const isForecast = activeTab === 'forecast';
  const isLocation = activeTab === 'location';

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-header">
          <div className="hero-eyebrow">Live Weather Intelligence Platform</div>
          <h1 className="hero-title">
            {activeTab === 'current' && 'Real-Time Weather Data'}
            {activeTab === 'forecast' && '14-Day Weather Forecast'}
            {activeTab === 'historical' && 'Historical Weather Archive'}
            {activeTab === 'marine' && 'Marine & Ocean Conditions'}
            {activeTab === 'location' && 'Location Discovery'}
          </h1>
          <p className="hero-subtitle">
            {activeTab === 'current' && 'Get live atmospheric conditions, air quality, astronomical data and more for any location worldwide.'}
            {activeTab === 'forecast' && 'Plan ahead with precision — up to 14 days of hourly weather forecasts with air quality data.'}
            {activeTab === 'historical' && 'Explore weather history dating back to 2008. Hourly breakdowns with astro data and precipitation records.'}
            {activeTab === 'marine' && 'Sailing, surfing, and ocean intelligence. Live swell heights, tide times, water temperature and more.'}
            {activeTab === 'location' && 'Find exact location coordinates for precise weather queries using our intelligent autocomplete engine.'}
          </p>
        </div>

        {/* Search Bar */}
        <div className="search-container">
          <div className="search-wrapper">
            <span className="search-icon">
              {isMarine ? '🧭' : '🔍'}
            </span>

            {isMarine ? (
              /* Marine: show coordinate inputs inline */
              <div className="coord-input-group" style={{ flex: 1, gap: '1rem' }}>
                <span className="coord-label">Lat</span>
                <input
                  type="number"
                  className="coord-input"
                  placeholder="45.00"
                  value={marineLatitude}
                  onChange={(e) => setMarineLatitude(e.target.value)}
                  step="0.01"
                  min="-90"
                  max="90"
                  id="marine-lat-input"
                />
                <span className="coord-label">Lon</span>
                <input
                  type="number"
                  className="coord-input"
                  placeholder="-2.00"
                  value={marineLongitude}
                  onChange={(e) => setMarineLongitude(e.target.value)}
                  step="0.01"
                  min="-180"
                  max="180"
                  id="marine-lon-input"
                />
              </div>
            ) : (
              <input
                id="weather-search-input"
                type="text"
                className="search-input"
                placeholder={
                  isLocation
                    ? 'Search for a city to get coordinates...'
                    : 'Search city, zip code, coordinates, or IP...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSearch();
                }}
                autoComplete="off"
              />
            )}

            <button
              id="search-submit-btn"
              className="search-btn"
              onClick={onSearch}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#000', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                  Fetching...
                </>
              ) : (
                <>
                  ⚡ {isMarine ? 'Get Marine Data' : 'Search'}
                </>
              )}
            </button>
          </div>

          {/* Location Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && !isMarine && (
            <div className="search-dropdown">
              {suggestions.map((loc, idx) => (
                <div
                  key={idx}
                  className="dropdown-item"
                  onClick={() => onSelectSuggestion(loc)}
                >
                  <span className="dropdown-location-icon">📍</span>
                  <div>
                    <div className="dropdown-location-name">{loc.name}</div>
                    <div className="dropdown-location-sub">
                      {loc.region ? `${loc.region}, ` : ''}{loc.country}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Filter / Option Bar */}
        <div className="filter-bar" style={{ marginTop: '1rem' }}>
          {/* Left: specific options per tab */}
          <div className="filter-group">
            {isForecast && (
              <>
                <span className="filter-label">Days:</span>
                {[1, 3, 7, 14].map((d) => (
                  <button
                    key={d}
                    className={`filter-chip ${forecastDays === d ? 'active' : ''}`}
                    onClick={() => setForecastDays(d)}
                    id={`forecast-days-${d}`}
                  >
                    {d}
                  </button>
                ))}
              </>
            )}
            {isHistorical && (
              <>
                <span className="filter-label">Date:</span>
                <div className="date-input-wrapper">
                  <input
                    id="historical-date-input"
                    type="date"
                    className="date-input"
                    value={historicalDate}
                    min={minDate}
                    max={maxDate}
                    onChange={(e) => setHistoricalDate(e.target.value)}
                  />
                </div>
              </>
            )}
            {isMarine && (
              <>
                <span className="filter-label">Tide Data:</span>
                <button
                  className={`filter-chip ${marineShowTide ? 'active' : ''}`}
                  onClick={() => setMarineShowTide(!marineShowTide)}
                  id="tide-toggle"
                >
                  {marineShowTide ? '🌊 On' : '🌊 Off'}
                </button>
              </>
            )}
            {!isMarine && !isLocation && (
              <>
                <span className="filter-label">Hourly:</span>
                <button
                  className={`filter-chip ${filterHourly ? 'active' : ''}`}
                  onClick={() => setFilterHourly(!filterHourly)}
                  id="hourly-toggle"
                >
                  {filterHourly ? 'On' : 'Off'}
                </button>
              </>
            )}
          </div>

          {/* Right: interval selector (for modes with hourly) */}
          {!isLocation && !isMarine && filterHourly && (
            <div className="filter-group">
              <span className="filter-label">Interval:</span>
              {[
                { val: 1, label: '1h' },
                { val: 3, label: '3h' },
                { val: 6, label: '6h' },
                { val: 12, label: '12h' },
                { val: 24, label: '24h' },
              ].map((iv) => (
                <button
                  key={iv.val}
                  className={`filter-chip ${filterInterval === iv.val ? 'active' : ''}`}
                  onClick={() => setFilterInterval(iv.val)}
                  id={`interval-${iv.val}`}
                >
                  {iv.label}
                </button>
              ))}
            </div>
          )}

          {/* Marine interval */}
          {isMarine && (
            <div className="filter-group">
              <span className="filter-label">Interval:</span>
              {[1, 3, 6, 12, 24].map((iv) => (
                <button
                  key={iv}
                  className={`filter-chip ${filterInterval === iv ? 'active' : ''}`}
                  onClick={() => setFilterInterval(iv)}
                  id={`marine-interval-${iv}`}
                >
                  {iv}h
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ========================
// EMPTY STATE
// ========================
function EmptyState({ activeTab }) {
  const configs = {
    current: { icon: '🌤️', title: 'Search for a Location', subtitle: 'Enter a city name, zip code, coordinates, or IP address to get real-time weather data.' },
    forecast: { icon: '📅', title: 'Search for a Forecast', subtitle: 'Enter a location to view up to 14 days of detailed weather forecasts with hourly breakdowns.' },
    historical: { icon: '🕰️', title: 'Explore Weather History', subtitle: 'Enter a location and select a past date to access historical weather records going back to 2008.' },
    marine: { icon: '🌊', title: 'Enter Coordinates', subtitle: 'Provide latitude and longitude coordinates to access marine weather, swell data, and tide forecasts.' },
    location: { icon: '📍', title: 'Find a Location', subtitle: 'Search for any city or place to get precise coordinates for accurate weather and marine queries.' },
  };

  const config = configs[activeTab] || configs.current;

  return (
    <div className="empty-state">
      <span className="empty-icon">{config.icon}</span>
      <h2 className="empty-title">{config.title}</h2>
      <p className="empty-subtitle">{config.subtitle}</p>

      {/* Feature chips */}
      <div style={{
        display: 'flex',
        gap: '0.75rem',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: '2rem',
      }}>
        {[
          'Real-Time Data',
          'Air Quality Index',
          'Astronomical Data',
          'Tide Forecasts',
          'Hourly Breakdown',
          'Marine Conditions',
        ].map((feature) => (
          <span
            key={feature}
            style={{
              padding: '0.3rem 0.9rem',
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              fontWeight: '500',
            }}
          >
            {feature}
          </span>
        ))}
      </div>
    </div>
  );
}

// ========================
// MAIN APP
// ========================
export default function App() {
  const [activeTab, setActiveTab] = useState('current');
  const [units, setUnits] = useState('m');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Data state per tab
  const [currentData, setCurrentData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [historicalData, setHistoricalData] = useState(null);
  const [marineData, setMarineData] = useState(null);
  const [locationData, setLocationData] = useState(null);

  // Suggestions
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestTimeout = useRef(null);

  // Filters
  const [forecastDays, setForecastDays] = useState(7);
  const [historicalDate, setHistoricalDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  });
  const [marineLatitude, setMarineLatitude] = useState('45.00');
  const [marineLongitude, setMarineLongitude] = useState('-2.00');
  const [filterHourly, setFilterHourly] = useState(true);
  const [filterInterval, setFilterInterval] = useState(3);
  const [marineShowTide, setMarineShowTide] = useState(true);

  // Toast system
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Auto-suggest as user types (only when autocomplete is available)
  useEffect(() => {
    if (activeTab === 'marine' || activeTab === 'location') return;
    if (searchQuery.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    clearTimeout(suggestTimeout.current);
    suggestTimeout.current = setTimeout(async () => {
      try {
        const result = await lookupLocation(searchQuery);
        // autocomplete returns results array
        if (result && result.results && Array.isArray(result.results)) {
          setSuggestions(result.results.slice(0, 5));
          setShowSuggestions(result.results.length > 0);
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch {
        // Silently fail - autocomplete may not be available on free plan
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 600);

    return () => clearTimeout(suggestTimeout.current);
  }, [searchQuery, activeTab]);

  // Hide suggestions on click outside
  useEffect(() => {
    const handleClick = () => setShowSuggestions(false);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleSelectSuggestion = useCallback((loc) => {
    setSearchQuery(loc.name);
    setShowSuggestions(false);
  }, []);

  const handleSelectLocationForWeather = useCallback((coords, name) => {
    setSearchQuery(coords);
    setActiveTab('current');
    // Auto-trigger search after state updates settle
    setTimeout(() => {
      document.getElementById('search-submit-btn')?.click();
    }, 200);
  }, []);

  const handleSearch = useCallback(async () => {
    setShowSuggestions(false);
    setError(null);

    // Marine: uses lat/lon directly
    if (activeTab === 'marine') {
      const lat = parseFloat(marineLatitude);
      const lon = parseFloat(marineLongitude);
      if (isNaN(lat) || isNaN(lon)) {
        setError('Please enter valid latitude and longitude values.');
        return;
      }
      setLoading(true);
      try {
        const data = await getMarineWeather(lat, lon, units, filterHourly ? 1 : 0, marineShowTide ? 'yes' : 'no');
        setMarineData(data);
        addToast(`Marine data loaded for ${lat}°, ${lon}°`, 'success');
      } catch (err) {
        setError(err.message);
        addToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
      return;
    }

    const query = searchQuery.trim();
    if (!query) {
      setError('Please enter a location to search.');
      return;
    }

    setLoading(true);
    try {
      let data;

      switch (activeTab) {
        case 'current':
          data = await getCurrentWeather(query, units);
          setCurrentData(data);
          addToast(`Weather data loaded for ${data.location?.name || query}`, 'success');
          break;

        case 'forecast':
          data = await getForecast(query, forecastDays, units, filterHourly ? 1 : 0, filterInterval);
          setForecastData(data);
          addToast(`${forecastDays}-day forecast loaded for ${data.location?.name || query}`, 'success');
          break;

        case 'historical':
          data = await getHistoricalWeather(query, historicalDate, units, filterHourly ? 1 : 0, filterInterval);
          setHistoricalData(data);
          addToast(`Historical data loaded for ${historicalDate}`, 'success');
          break;

        case 'location':
          data = await lookupLocation(query);
          setLocationData(data);
          addToast(`Found ${data.results?.length || 0} location(s) for "${query}"`, 'success');
          break;

        default:
          break;
      }
    } catch (err) {
      let message = err.message || 'An unexpected error occurred.';
      // Make error messages more user-friendly
      if (message.includes('Proxy error') || message.includes('Failed to fetch')) {
        message = 'Network error: Could not reach the weather service. Please check your internet connection and try again.';
      } else if (message.toLowerCase().includes('access restricted') || message.toLowerCase().includes('https access')) {
        message = 'API access error: This endpoint may require a higher subscription plan.';
      }
      setError(message);
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  }, [activeTab, searchQuery, units, forecastDays, historicalDate, marineLatitude, marineLongitude, filterHourly, filterInterval, marineShowTide, addToast]);

  // Get current data for activeTab
  const getViewData = () => {
    switch (activeTab) {
      case 'current': return currentData;
      case 'forecast': return forecastData;
      case 'historical': return historicalData;
      case 'marine': return marineData;
      case 'location': return locationData;
      default: return null;
    }
  };

  const hasData = getViewData() !== null;

  return (
    <div className="app-wrapper">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        units={units}
        setUnits={setUnits}
      />

      <SearchSection
        activeTab={activeTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearch={handleSearch}
        loading={loading}
        suggestions={suggestions}
        showSuggestions={showSuggestions}
        onSelectSuggestion={handleSelectSuggestion}
        forecastDays={forecastDays}
        setForecastDays={setForecastDays}
        historicalDate={historicalDate}
        setHistoricalDate={setHistoricalDate}
        marineLatitude={marineLatitude}
        setMarineLatitude={setMarineLatitude}
        marineLongitude={marineLongitude}
        setMarineLongitude={setMarineLongitude}
        filterHourly={filterHourly}
        setFilterHourly={setFilterHourly}
        filterInterval={filterInterval}
        setFilterInterval={setFilterInterval}
        marineShowTide={marineShowTide}
        setMarineShowTide={setMarineShowTide}
      />

      {/* Main Content */}
      <main className="content-area">
        <div className="container">
          {/* Loading */}
          {loading && (
            <div className="loading-wrapper">
              <div className="loader-ring" />
              <div className="loading-text">
                Fetching atmospheric data
                <span style={{ animation: 'pulse-dot 1s infinite', display: 'inline-block', marginLeft: '4px' }}>...</span>
              </div>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="glass-card error-card fade-in">
              <div className="error-icon">⚡</div>
              <div className="error-title">Data Fetch Error</div>
              <div className="error-message">{error}</div>
              <button
                onClick={() => setError(null)}
                style={{
                  marginTop: '1rem',
                  padding: '0.5rem 1.5rem',
                  background: 'rgba(251, 113, 133, 0.1)',
                  border: '1px solid rgba(251, 113, 133, 0.3)',
                  borderRadius: 'var(--radius-full)',
                  color: 'var(--accent-rose)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  fontFamily: 'var(--font-body)',
                }}
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && !hasData && (
            <EmptyState activeTab={activeTab} />
          )}

          {/* Data Views */}
          {!loading && !error && hasData && (
            <>
              {activeTab === 'current' && currentData && (
                <CurrentView data={currentData} units={units} />
              )}
              {activeTab === 'forecast' && forecastData && (
                <ForecastView data={forecastData} units={units} />
              )}
              {activeTab === 'historical' && historicalData && (
                <HistoricalView data={historicalData} units={units} />
              )}
              {activeTab === 'marine' && marineData && (
                <MarineView data={marineData} units={units} />
              )}
              {activeTab === 'location' && locationData && (
                <LocationView
                  data={locationData}
                  onSelectLocation={handleSelectLocationForWeather}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Mobile Tab Bar */}
      <div className="mobile-tab-bar">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`mobile-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            id={`mobile-tab-${tab.id}`}
          >
            <span className="tab-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Footer */}
      <footer className="app-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            © 2026 <span>AtmoSphere</span> · Premium Weather Intelligence
          </div>
          <div className="footer-links">
            <a href="#" className="footer-link">Privacy</a>
            <a href="#" className="footer-link">Terms</a>
            <a href="#" className="footer-link">API Docs</a>
            <a href="#" className="footer-link">Support</a>
          </div>
          <div className="footer-api">
            Powered by <span className="powered-badge">Weatherstack</span>
          </div>
        </div>
      </footer>

      {/* Toast Notifications */}
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

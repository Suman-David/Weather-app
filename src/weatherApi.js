// WeatherStack API Service
// Base URL: http://api.weatherstack.com (HTTP only on free plan)
// API Key: 887a68fc5d1c79bff8d80a40d0b7585a

const API_KEY = '887a68fc5d1c79bff8d80a40d0b7585a';
// Weatherstack free plan only supports HTTP (not HTTPS)
const BASE_URL = 'http://api.weatherstack.com';

// CORS proxy options - try multiple for reliability
const CORS_PROXIES = [
    'https://corsproxy.io/?',
    'https://api.allorigins.win/get?url=',
];

async function fetchWithProxy(targetUrl, proxyUrl) {
    const isAllOrigins = proxyUrl.includes('allorigins');

    if (isAllOrigins) {
        const response = await fetch(proxyUrl + encodeURIComponent(targetUrl));
        if (!response.ok) throw new Error(`Proxy error ${response.status}`);
        const proxyData = await response.json();
        const data = JSON.parse(proxyData.contents);
        if (data.success === false) {
            throw new Error(data.error?.info || 'API error occurred');
        }
        return data;
    } else {
        // corsproxy.io: returns the raw response
        const response = await fetch(proxyUrl + encodeURIComponent(targetUrl));
        if (!response.ok) throw new Error(`Proxy error ${response.status}`);
        const data = await response.json();
        if (data.success === false) {
            throw new Error(data.error?.info || 'API error occurred');
        }
        return data;
    }
}

async function fetchWeather(endpoint, params) {
    const searchParams = new URLSearchParams({
        access_key: API_KEY,
        ...params,
    });

    const targetUrl = `${BASE_URL}/${endpoint}?${searchParams.toString()}`;

    // Try each CORS proxy in order
    let lastError = null;
    for (const proxy of CORS_PROXIES) {
        try {
            const data = await fetchWithProxy(targetUrl, proxy);
            return data;
        } catch (err) {
            lastError = err;
            // If it's an API-level error (not a fetch error), throw immediately
            if (err.message && !err.message.startsWith('Proxy error') && !err.message.includes('fetch')) {
                throw err;
            }
            // Otherwise try next proxy
            console.warn(`Proxy ${proxy} failed:`, err.message);
        }
    }

    throw new Error(lastError?.message || 'Failed to fetch weather data. Please check your internet connection.');
}

/**
 * Get current weather for a location
 * @param {string} query - City name, zip code, lat,lon, or IP
 * @param {string} units - 'm' (metric), 's' (scientific), 'f' (fahrenheit)
 */
export async function getCurrentWeather(query, units = 'm') {
    return fetchWeather('current', { query, units });
}

/**
 * Get weather forecast up to 14 days
 * @param {string} query - Location query
 * @param {number} forecastDays - Number of forecast days (1-14)
 * @param {string} units - Unit type
 * @param {number} hourly - 1 to include hourly, 0 to exclude
 * @param {number} interval - Hourly interval (1, 3, 6, 12, 24)
 */
export async function getForecast(query, forecastDays = 7, units = 'm', hourly = 1, interval = 3) {
    return fetchWeather('forecast', { query, forecast_days: forecastDays, units, hourly, interval });
}

/**
 * Get historical weather for a specific date
 * @param {string} query - Location query
 * @param {string} historicalDate - Date in YYYY-MM-DD format
 * @param {string} units - Unit type
 * @param {number} hourly - Include hourly data
 * @param {number} interval - Hourly interval
 */
export async function getHistoricalWeather(query, historicalDate, units = 'm', hourly = 1, interval = 3) {
    return fetchWeather('historical', {
        query,
        historical_date: historicalDate,
        units,
        hourly,
        interval,
    });
}

/**
 * Get marine weather for a location (lat/lon required)
 * @param {number} latitude
 * @param {number} longitude
 * @param {string} units - Unit type
 * @param {number} hourly - Include hourly marine data
 * @param {string} tide - 'yes' or 'no'
 */
export async function getMarineWeather(latitude, longitude, units = 'm', hourly = 1, tide = 'yes') {
    return fetchWeather('marine', { latitude, longitude, units, hourly, tide });
}

/**
 * Location autocomplete/lookup
 * @param {string} query - Location search term
 */
export async function lookupLocation(query) {
    return fetchWeather('autocomplete', { query });
}

/**
 * Utility: Get UV index label
 */
export function getUVLabel(index) {
    const i = parseInt(index) || 0;
    if (i <= 2) return { label: 'Low', color: '#57d94f' };
    if (i <= 5) return { label: 'Moderate', color: '#e8cf2e' };
    if (i <= 7) return { label: 'High', color: '#f5a623' };
    if (i <= 10) return { label: 'Very High', color: '#e8433a' };
    return { label: 'Extreme', color: '#9b59b6' };
}

/**
 * Utility: Get AQI label from US EPA index
 */
export function getAQILabel(index) {
    const labels = [
        { label: 'Good', color: '#57d94f', bg: 'rgba(87, 217, 79, 0.12)' },
        { label: 'Moderate', color: '#e8cf2e', bg: 'rgba(232, 207, 46, 0.12)' },
        { label: 'Unhealthy (Sensitive)', color: '#f5a623', bg: 'rgba(245, 166, 35, 0.12)' },
        { label: 'Unhealthy', color: '#e8433a', bg: 'rgba(232, 67, 58, 0.12)' },
        { label: 'Very Unhealthy', color: '#9b59b6', bg: 'rgba(155, 89, 182, 0.12)' },
        { label: 'Hazardous', color: '#6b1a1a', bg: 'rgba(107, 26, 26, 0.12)' },
    ];
    return labels[Math.min((parseInt(index) || 1) - 1, 5)] || labels[0];
}

/**
 * Utility: Get wind direction arrow emoji
 */
export function getWindArrow(degree) {
    const directions = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
    const index = Math.round((parseInt(degree) || 0) / 45) % 8;
    return directions[index];
}

/**
 * Utility: Format hourly time from API (e.g., 0, 100, 200...)
 */
export function formatHourlyTime(time) {
    const t = parseInt(time) || 0;
    const hours = Math.floor(t / 100);
    const ampm = hours < 12 ? 'AM' : 'PM';
    const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${displayHour}:00 ${ampm}`;
}

/**
 * Utility: Get temperature unit symbol
 */
export function getTempUnit(units) {
    if (units === 'f') return '°F';
    if (units === 's') return 'K';
    return '°C';
}

/**
 * Utility: Get speed unit
 */
export function getSpeedUnit(units) {
    if (units === 'f') return 'mph';
    return 'km/h';
}

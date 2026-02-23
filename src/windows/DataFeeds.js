/**
 * DataFeeds — Fetches real-time data for World Monitor panels.
 * Uses free/public APIs only (no API keys required for basic functionality).
 */

// ═══ EARTHQUAKES (USGS) ═══
export async function fetchEarthquakes() {
  const res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson');
  const data = await res.json();
  return data.features.map(f => ({
    id: f.id,
    title: f.properties.place,
    mag: f.properties.mag,
    time: new Date(f.properties.time),
    lat: f.geometry.coordinates[1],
    lon: f.geometry.coordinates[0],
    depth: f.geometry.coordinates[2],
    url: f.properties.url,
    tsunami: f.properties.tsunami,
    type: f.properties.type
  }));
}

// ═══ NATURAL EVENTS (NASA EONET) ═══
export async function fetchNaturalEvents() {
  const res = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=10&limit=30');
  const data = await res.json();
  return data.events.map(e => {
    const coords = e.geometry?.[0]?.coordinates;
    return {
      id: e.id,
      title: e.title,
      categories: e.categories.map(c => c.title),
      date: e.geometry?.[0]?.date,
      lat: coords && !Array.isArray(coords[0]) ? coords[1] : null,
      lon: coords && !Array.isArray(coords[0]) ? coords[0] : null,
      link: e.link
    };
  }).filter(e => e.lat !== null);
}

// ═══ WEATHER ALERTS (US NWS) ═══
export async function fetchWeatherAlerts() {
  const res = await fetch('https://api.weather.gov/alerts/active?status=actual&severity=Extreme,Severe&limit=20');
  const data = await res.json();
  return (data.features || []).map(f => ({
    id: f.properties.id,
    event: f.properties.event,
    headline: f.properties.headline,
    severity: f.properties.severity,
    area: f.properties.areaDesc,
    onset: f.properties.onset,
    expires: f.properties.expires,
    sender: f.properties.senderName
  }));
}

// ═══ NEWS (RSS via public proxy) ═══
const RSS_FEEDS = [
  { name: 'Reuters World', url: 'https://feeds.reuters.com/Reuters/worldNews' },
  { name: 'BBC World', url: 'http://feeds.bbci.co.uk/news/world/rss.xml' },
  { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
];

// Simple RSS parser for browser
function parseRSSItems(xmlText, source) {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'text/xml');
    const items = doc.querySelectorAll('item');
    const results = [];
    items.forEach((item, idx) => {
      if (idx >= 8) return; // limit per source
      results.push({
        title: item.querySelector('title')?.textContent || '',
        link: item.querySelector('link')?.textContent || '',
        description: item.querySelector('description')?.textContent?.replace(/<[^>]*>/g, '').slice(0, 200) || '',
        pubDate: item.querySelector('pubDate')?.textContent || '',
        source: source
      });
    });
    return results;
  } catch {
    return [];
  }
}

export async function fetchNews() {
  // Use a public RSS-to-JSON proxy or fallback to direct fetch
  const allNews = [];
  const PROXY = 'https://api.allorigins.win/raw?url=';

  for (const feed of RSS_FEEDS) {
    try {
      const res = await fetch(PROXY + encodeURIComponent(feed.url), {
        signal: AbortSignal.timeout(8000)
      });
      const text = await res.text();
      const items = parseRSSItems(text, feed.name);
      allNews.push(...items);
    } catch {
      // Feed unavailable, skip
    }
  }

  // Sort by date, newest first
  allNews.sort((a, b) => {
    const da = new Date(a.pubDate || 0);
    const db = new Date(b.pubDate || 0);
    return db - da;
  });

  return allNews;
}

// ═══ CRYPTO PRICES (CoinGecko free) ═══
export async function fetchCrypto() {
  try {
    const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,dogecoin,cardano&vs_currencies=usd&include_24hr_change=true', {
      signal: AbortSignal.timeout(8000)
    });
    const data = await res.json();
    return Object.entries(data).map(([id, info]) => ({
      id,
      name: id.charAt(0).toUpperCase() + id.slice(1),
      price: info.usd,
      change24h: info.usd_24h_change
    }));
  } catch {
    return [];
  }
}

// ═══ ISS CREW & POSITION ═══
export async function fetchISSData() {
  const [posRes, crewRes] = await Promise.allSettled([
    fetch('https://api.wheretheiss.at/v1/satellites/25544'),
    fetch('https://api.open-notify.org/astros.json')
  ]);

  const result = { lat: null, lon: null, alt: null, crew: null };

  if (posRes.status === 'fulfilled') {
    const data = await posRes.value.json();
    result.lat = parseFloat(data.latitude);
    result.lon = parseFloat(data.longitude);
    result.alt = parseFloat(data.altitude);
  }

  if (crewRes.status === 'fulfilled') {
    const data = await crewRes.value.json();
    result.crew = data.number;
  }

  return result;
}

// ═══ CONFLICTS (ACLED stub — would need API key for real data) ═══
// Using static conflict data from Gemini_Claude_Earth as fallback
export function getStaticConflicts() {
  return [
    { region: 'Ukraine - Russia', severity: 'CRITICAL', lat: 48.38, lon: 35.04, note: 'Ongoing full-scale invasion since Feb 2022' },
    { region: 'Gaza - Israel', severity: 'CRITICAL', lat: 31.35, lon: 34.31, note: 'Active military operations' },
    { region: 'Sudan', severity: 'HIGH', lat: 15.50, lon: 32.53, note: 'Civil war between SAF and RSF' },
    { region: 'Myanmar', severity: 'HIGH', lat: 19.76, lon: 96.07, note: 'Military junta vs resistance forces' },
    { region: 'DR Congo', severity: 'HIGH', lat: -1.67, lon: 29.22, note: 'M23 and armed group violence' },
    { region: 'Syria', severity: 'MEDIUM', lat: 36.20, lon: 37.16, note: 'Post-Assad transition tensions' },
    { region: 'Haiti', severity: 'MEDIUM', lat: 18.54, lon: -72.34, note: 'Gang violence and state collapse' },
    { region: 'Ethiopia - Tigray', severity: 'MEDIUM', lat: 13.50, lon: 39.47, note: 'Post-ceasefire fragility' },
    { region: 'Somalia', severity: 'MEDIUM', lat: 2.05, lon: 45.32, note: 'Al-Shabaab insurgency' },
    { region: 'Yemen', severity: 'MEDIUM', lat: 15.37, lon: 44.19, note: 'Houthi attacks and Red Sea tensions' },
    { region: 'Sahel Region', severity: 'HIGH', lat: 14.00, lon: 1.00, note: 'Jihadist insurgencies across Mali, Burkina Faso, Niger' },
    { region: 'Taiwan Strait', severity: 'WATCH', lat: 24.00, lon: 121.00, note: 'Elevated military tensions' },
  ];
}

// ═══ WORLD STATS ═══
export function getWorldStats() {
  // Approximate real-time counters
  const baseDate = new Date('2025-01-01');
  const now = new Date();
  const daysSince = (now - baseDate) / (1000 * 60 * 60 * 24);
  const basePop = 8189700000;
  const popGrowthPerDay = 200000; // ~73M/year

  return {
    population: Math.round(basePop + daysSince * popGrowthPerDay),
    co2ppm: (427 + daysSince * 0.006).toFixed(1), // ~2.2 ppm/year
    tempAnomaly: '+1.48',
    seaLevelRise: (3.6 + daysSince * 0.01).toFixed(1) + 'mm/yr',
    arcticIce: '4.2M km²',
  };
}

// ═══ Refresh scheduler ═══
export class DataRefresher {
  constructor() {
    this.callbacks = new Map();
    this.intervals = new Map();
  }

  schedule(id, fetchFn, intervalMs, callback) {
    // Initial fetch
    this._run(id, fetchFn, callback);

    // Periodic refresh
    const timer = setInterval(() => {
      this._run(id, fetchFn, callback);
    }, intervalMs);
    this.intervals.set(id, timer);
  }

  async _run(id, fetchFn, callback) {
    try {
      const data = await fetchFn();
      callback(data, null);
    } catch (err) {
      callback(null, err);
    }
  }

  stop(id) {
    const timer = this.intervals.get(id);
    if (timer) {
      clearInterval(timer);
      this.intervals.delete(id);
    }
  }

  stopAll() {
    this.intervals.forEach(timer => clearInterval(timer));
    this.intervals.clear();
  }
}

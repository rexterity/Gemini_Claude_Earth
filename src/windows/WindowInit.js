/**
 * WindowInit — Initializes all World Monitor windows on top of the globe.
 * This is the main integration point between the globe and the data panels.
 */

import { WindowManager } from './WindowManager.js';
import { DataRefresher, fetchEarthquakes, fetchNaturalEvents, fetchWeatherAlerts, fetchNews, fetchCrypto, getStaticConflicts, getWorldStats } from './DataFeeds.js';
import { renderEarthquakePanel } from './panels/EarthquakePanel.js';
import { renderNewsPanel } from './panels/NewsPanel.js';
import { renderConflictPanel } from './panels/ConflictPanel.js';
import { renderWeatherPanel } from './panels/WeatherPanel.js';
import { renderNaturalEventsPanel } from './panels/NaturalEventsPanel.js';
import { renderCryptoPanel } from './panels/CryptoPanel.js';
import { renderWorldStatsPanel } from './panels/WorldStatsPanel.js';

const REFRESH_INTERVALS = {
  earthquakes: 120_000,   // 2 min
  news: 300_000,          // 5 min
  weather: 180_000,       // 3 min
  naturalEvents: 300_000, // 5 min
  crypto: 60_000,         // 1 min
  worldStats: 30_000,     // 30 sec (local calculation)
};

// Default window positions — cascading from top-left
const DEFAULT_POSITIONS = {
  news:          { x: 20,  y: 80,  width: 420, height: 400 },
  earthquakes:   { x: 460, y: 80,  width: 400, height: 380 },
  conflicts:     { x: 20,  y: 500, width: 400, height: 360 },
  weather:       { x: 460, y: 480, width: 400, height: 340 },
  naturalEvents: { x: 880, y: 80,  width: 400, height: 380 },
  crypto:        { x: 880, y: 480, width: 340, height: 340 },
  worldStats:    { x: 1240, y: 80, width: 340, height: 380 },
};

/**
 * flyToLatLon callback — set by main.js so panels can click-to-fly
 */
let flyCallback = null;
export function setFlyCallback(fn) {
  flyCallback = fn;
}

function setupClickToFly(container) {
  container.addEventListener('click', (e) => {
    const item = e.target.closest('[data-lat][data-lon]');
    if (item && flyCallback) {
      const lat = parseFloat(item.dataset.lat);
      const lon = parseFloat(item.dataset.lon);
      if (!isNaN(lat) && !isNaN(lon)) {
        flyCallback(lat, lon);
      }
    }
  });
}

export function initWindows() {
  // Create window layer if not exists
  let layer = document.getElementById('window-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'window-layer';
    document.body.appendChild(layer);
  }

  const wm = new WindowManager(layer);
  const refresher = new DataRefresher();

  // ═══ NEWS ═══
  const newsWin = wm.register({
    id: 'news',
    title: 'World News',
    icon: '\uD83D\uDCF0',
    ...DEFAULT_POSITIONS.news,
    content: '<div class="gm-panel-loading">Fetching news feeds...</div>'
  });
  newsWin.setBadge('LIVE', 'live');

  refresher.schedule('news', fetchNews, REFRESH_INTERVALS.news, (data, err) => {
    if (data) {
      newsWin.setContent(renderNewsPanel(data));
      newsWin.setBadge(`${data.length}`, 'count');
    }
  });

  // ═══ EARTHQUAKES ═══
  const quakeWin = wm.register({
    id: 'earthquakes',
    title: 'Earthquakes',
    icon: '\uD83C\uDF0D',
    ...DEFAULT_POSITIONS.earthquakes,
    content: '<div class="gm-panel-loading">Fetching USGS data...</div>'
  });
  quakeWin.setBadge('LIVE', 'live');

  refresher.schedule('earthquakes', fetchEarthquakes, REFRESH_INTERVALS.earthquakes, (data, err) => {
    if (data) {
      quakeWin.setContent(renderEarthquakePanel(data));
      setupClickToFly(quakeWin.getBody());
      const maxMag = Math.max(...data.map(q => q.mag));
      quakeWin.setBadge(`${data.length} | M${maxMag.toFixed(1)}`, maxMag >= 5 ? 'alert' : 'count');
    }
  });

  // ═══ CONFLICTS ═══
  const conflictWin = wm.register({
    id: 'conflicts',
    title: 'Global Conflicts',
    icon: '\u2694\uFE0F',
    ...DEFAULT_POSITIONS.conflicts,
    content: '<div class="gm-panel-loading">Loading conflict data...</div>'
  });

  // Conflicts use static data (would need ACLED API key for live)
  const conflicts = getStaticConflicts();
  conflictWin.setContent(renderConflictPanel(conflicts));
  setupClickToFly(conflictWin.getBody());
  const critical = conflicts.filter(c => c.severity === 'CRITICAL').length;
  conflictWin.setBadge(`${critical} CRITICAL`, 'alert');

  // ═══ WEATHER ═══
  const weatherWin = wm.register({
    id: 'weather',
    title: 'Weather Alerts',
    icon: '\u26C8\uFE0F',
    ...DEFAULT_POSITIONS.weather,
    content: '<div class="gm-panel-loading">Fetching NWS alerts...</div>'
  });
  weatherWin.setBadge('LIVE', 'live');

  refresher.schedule('weather', fetchWeatherAlerts, REFRESH_INTERVALS.weather, (data, err) => {
    if (data) {
      weatherWin.setContent(renderWeatherPanel(data));
      weatherWin.setBadge(data.length > 0 ? `${data.length}` : '', data.length > 0 ? 'count' : '');
    }
  });

  // ═══ NATURAL EVENTS ═══
  const eventsWin = wm.register({
    id: 'naturalEvents',
    title: 'Natural Events',
    icon: '\uD83C\uDF0B',
    ...DEFAULT_POSITIONS.naturalEvents,
    content: '<div class="gm-panel-loading">Fetching NASA EONET...</div>'
  });
  eventsWin.setBadge('LIVE', 'live');

  refresher.schedule('naturalEvents', fetchNaturalEvents, REFRESH_INTERVALS.naturalEvents, (data, err) => {
    if (data) {
      eventsWin.setContent(renderNaturalEventsPanel(data));
      setupClickToFly(eventsWin.getBody());
      eventsWin.setBadge(`${data.length}`, 'count');
    }
  });

  // ═══ CRYPTO ═══
  const cryptoWin = wm.register({
    id: 'crypto',
    title: 'Crypto Markets',
    icon: '\u20BF',
    ...DEFAULT_POSITIONS.crypto,
    content: '<div class="gm-panel-loading">Fetching prices...</div>'
  });
  cryptoWin.setBadge('LIVE', 'live');

  refresher.schedule('crypto', fetchCrypto, REFRESH_INTERVALS.crypto, (data, err) => {
    if (data && data.length > 0) {
      cryptoWin.setContent(renderCryptoPanel(data));
      const btc = data.find(c => c.id === 'bitcoin');
      if (btc) cryptoWin.setBadge(`BTC $${Math.round(btc.price).toLocaleString()}`, 'count');
    }
  });

  // ═══ WORLD STATS ═══
  const statsWin = wm.register({
    id: 'worldStats',
    title: 'World Statistics',
    icon: '\uD83D\uDCCA',
    ...DEFAULT_POSITIONS.worldStats,
    content: '<div class="gm-panel-loading">Calculating...</div>'
  });

  refresher.schedule('worldStats', () => Promise.resolve(getWorldStats()), REFRESH_INTERVALS.worldStats, (data) => {
    if (data) {
      statsWin.setContent(renderWorldStatsPanel(data));
    }
  });

  return { wm, refresher };
}

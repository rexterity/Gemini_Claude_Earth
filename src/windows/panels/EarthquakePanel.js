/**
 * EarthquakePanel — Renders USGS earthquake data inside a draggable window.
 */

function magColor(mag) {
  if (mag >= 6) return '#ff4040';
  if (mag >= 5) return '#ff8c00';
  if (mag >= 4) return '#ffaa00';
  if (mag >= 3) return '#40c0ff';
  return '#7a8fa6';
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return seconds + 's ago';
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
  return Math.floor(seconds / 86400) + 'd ago';
}

export function renderEarthquakePanel(quakes) {
  if (!quakes || quakes.length === 0) {
    return '<div class="gm-panel-empty">No recent earthquakes</div>';
  }

  const sorted = [...quakes].sort((a, b) => b.mag - a.mag);
  const items = sorted.slice(0, 20).map(q => {
    const color = magColor(q.mag);
    const tsunami = q.tsunami ? ' <span class="gm-tag gm-tag-alert">TSUNAMI</span>' : '';
    return `
      <div class="gm-feed-item" data-lat="${q.lat}" data-lon="${q.lon}">
        <div class="gm-feed-mag" style="color:${color};border-color:${color}">
          ${q.mag.toFixed(1)}
        </div>
        <div class="gm-feed-detail">
          <div class="gm-feed-title">${q.title}${tsunami}</div>
          <div class="gm-feed-meta">
            <span>${timeAgo(q.time)}</span>
            <span>Depth: ${q.depth.toFixed(1)}km</span>
            <span>${q.lat.toFixed(2)}, ${q.lon.toFixed(2)}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  const maxMag = sorted[0]?.mag?.toFixed(1) || '?';
  const count = quakes.length;

  return `
    <div class="gm-panel-stats">
      <span class="gm-stat"><strong>${count}</strong> quakes (24h)</span>
      <span class="gm-stat">Max: <strong style="color:${magColor(sorted[0]?.mag)}">${maxMag}</strong></span>
    </div>
    <div class="gm-feed-list">${items}</div>
  `;
}

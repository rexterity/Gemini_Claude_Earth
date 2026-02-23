/**
 * WeatherPanel — Renders NWS severe weather alerts inside a draggable window.
 */

function severityColor(severity) {
  switch (severity) {
    case 'Extreme': return '#ff4040';
    case 'Severe': return '#ff8c00';
    case 'Moderate': return '#ffaa00';
    default: return '#40c0ff';
  }
}

function formatTime(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function renderWeatherPanel(alerts) {
  if (!alerts || alerts.length === 0) {
    return `
      <div class="gm-panel-empty">
        <div>No active severe weather alerts</div>
        <div class="gm-panel-note">Monitoring US NWS for Extreme/Severe alerts</div>
      </div>`;
  }

  const items = alerts.slice(0, 15).map(a => {
    const color = severityColor(a.severity);
    return `
      <div class="gm-feed-item gm-weather-item">
        <div class="gm-feed-severity" style="color:${color}">
          <span class="gm-severity-label">${a.severity}</span>
        </div>
        <div class="gm-feed-detail">
          <div class="gm-feed-title">${a.event}</div>
          <div class="gm-feed-desc">${a.headline || ''}</div>
          <div class="gm-feed-meta">
            <span>${a.area?.slice(0, 60) || ''}</span>
            <span>${formatTime(a.onset)} - ${formatTime(a.expires)}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  const extreme = alerts.filter(a => a.severity === 'Extreme').length;
  const severe = alerts.filter(a => a.severity === 'Severe').length;

  return `
    <div class="gm-panel-stats">
      <span class="gm-stat"><strong>${alerts.length}</strong> active alerts</span>
      ${extreme > 0 ? `<span class="gm-stat" style="color:#ff4040"><strong>${extreme}</strong> extreme</span>` : ''}
      ${severe > 0 ? `<span class="gm-stat" style="color:#ff8c00"><strong>${severe}</strong> severe</span>` : ''}
    </div>
    <div class="gm-feed-list">${items}</div>
  `;
}

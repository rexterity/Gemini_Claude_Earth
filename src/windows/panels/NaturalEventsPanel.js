/**
 * NaturalEventsPanel — Renders NASA EONET natural disaster events.
 */

function categoryColor(cat) {
  if (cat.includes('Wildfire')) return '#ff4040';
  if (cat.includes('Volcan')) return '#ff6600';
  if (cat.includes('Severe Storm')) return '#9040ff';
  if (cat.includes('Flood')) return '#4080ff';
  if (cat.includes('Earthquake')) return '#ffaa00';
  if (cat.includes('Iceberg')) return '#80e0ff';
  return '#40c0ff';
}

function categoryIcon(cat) {
  if (cat.includes('Wildfire')) return '\uD83D\uDD25';
  if (cat.includes('Volcan')) return '\uD83C\uDF0B';
  if (cat.includes('Severe Storm')) return '\uD83C\uDF00';
  if (cat.includes('Flood')) return '\uD83C\uDF0A';
  if (cat.includes('Earthquake')) return '\uD83D\uDCA5';
  if (cat.includes('Iceberg')) return '\u2744\uFE0F';
  return '\u26A0\uFE0F';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function renderNaturalEventsPanel(events) {
  if (!events || events.length === 0) {
    return '<div class="gm-panel-empty">Loading NASA EONET events...</div>';
  }

  const items = events.slice(0, 20).map(e => {
    const cat = e.categories[0] || 'Unknown';
    const color = categoryColor(cat);
    const icon = categoryIcon(cat);
    return `
      <div class="gm-feed-item" data-lat="${e.lat}" data-lon="${e.lon}">
        <div class="gm-feed-icon" style="color:${color}">${icon}</div>
        <div class="gm-feed-detail">
          <div class="gm-feed-title">${e.title}</div>
          <div class="gm-feed-meta">
            <span class="gm-source-tag" style="color:${color}">${cat}</span>
            <span>${formatDate(e.date)}</span>
            <span>${e.lat.toFixed(2)}, ${e.lon.toFixed(2)}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  // Count by category
  const cats = {};
  events.forEach(e => {
    const c = e.categories[0] || 'Other';
    cats[c] = (cats[c] || 0) + 1;
  });

  return `
    <div class="gm-panel-stats">
      <span class="gm-stat"><strong>${events.length}</strong> active events</span>
      ${Object.entries(cats).slice(0, 3).map(([c, n]) =>
        `<span class="gm-stat" style="color:${categoryColor(c)}">${c}: <strong>${n}</strong></span>`
      ).join('')}
    </div>
    <div class="gm-feed-list">${items}</div>
  `;
}

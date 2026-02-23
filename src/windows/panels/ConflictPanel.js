/**
 * ConflictPanel — Renders global conflict zones inside a draggable window.
 */

function severityColor(severity) {
  switch (severity) {
    case 'CRITICAL': return '#ff4040';
    case 'HIGH': return '#ff8c00';
    case 'MEDIUM': return '#ffaa00';
    case 'WATCH': return '#40c0ff';
    default: return '#7a8fa6';
  }
}

function severityIcon(severity) {
  switch (severity) {
    case 'CRITICAL': return '\u26A0'; // warning
    case 'HIGH': return '\u2622';     // radioactive
    case 'MEDIUM': return '\u25CF';   // circle
    case 'WATCH': return '\u25CB';    // open circle
    default: return '\u25CB';
  }
}

export function renderConflictPanel(conflicts) {
  if (!conflicts || conflicts.length === 0) {
    return '<div class="gm-panel-empty">No conflict data</div>';
  }

  const sorted = [...conflicts].sort((a, b) => {
    const order = { 'CRITICAL': 0, 'HIGH': 1, 'MEDIUM': 2, 'WATCH': 3 };
    return (order[a.severity] ?? 9) - (order[b.severity] ?? 9);
  });

  const items = sorted.map(c => {
    const color = severityColor(c.severity);
    const icon = severityIcon(c.severity);
    return `
      <div class="gm-feed-item" data-lat="${c.lat}" data-lon="${c.lon}">
        <div class="gm-feed-severity" style="color:${color}">
          <span class="gm-severity-icon">${icon}</span>
          <span class="gm-severity-label">${c.severity}</span>
        </div>
        <div class="gm-feed-detail">
          <div class="gm-feed-title">${c.region}</div>
          <div class="gm-feed-desc">${c.note}</div>
        </div>
      </div>`;
  }).join('');

  const critical = sorted.filter(c => c.severity === 'CRITICAL').length;
  const high = sorted.filter(c => c.severity === 'HIGH').length;

  return `
    <div class="gm-panel-stats">
      <span class="gm-stat"><strong>${sorted.length}</strong> active zones</span>
      <span class="gm-stat" style="color:#ff4040"><strong>${critical}</strong> critical</span>
      <span class="gm-stat" style="color:#ff8c00"><strong>${high}</strong> high</span>
    </div>
    <div class="gm-feed-list">${items}</div>
  `;
}

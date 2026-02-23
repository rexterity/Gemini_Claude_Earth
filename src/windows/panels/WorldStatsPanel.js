/**
 * WorldStatsPanel — Renders real-time world statistics inside a draggable window.
 */

export function renderWorldStatsPanel(stats) {
  if (!stats) {
    return '<div class="gm-panel-empty">Loading world statistics...</div>';
  }

  return `
    <div class="gm-stats-grid">
      <div class="gm-stat-card">
        <div class="gm-stat-label">WORLD POPULATION</div>
        <div class="gm-stat-value gm-stat-pop">${stats.population.toLocaleString()}</div>
        <div class="gm-stat-sub">+~200,000/day</div>
      </div>
      <div class="gm-stat-card">
        <div class="gm-stat-label">CO\u2082 CONCENTRATION</div>
        <div class="gm-stat-value gm-stat-co2">${stats.co2ppm} ppm</div>
        <div class="gm-stat-sub">+2.2 ppm/year</div>
      </div>
      <div class="gm-stat-card">
        <div class="gm-stat-label">TEMP ANOMALY</div>
        <div class="gm-stat-value gm-stat-temp">${stats.tempAnomaly}\u00B0C</div>
        <div class="gm-stat-sub">vs pre-industrial baseline</div>
      </div>
      <div class="gm-stat-card">
        <div class="gm-stat-label">SEA LEVEL RISE</div>
        <div class="gm-stat-value gm-stat-sea">${stats.seaLevelRise}</div>
        <div class="gm-stat-sub">current rate</div>
      </div>
      <div class="gm-stat-card">
        <div class="gm-stat-label">ARCTIC ICE EXTENT</div>
        <div class="gm-stat-value gm-stat-ice">${stats.arcticIce}</div>
        <div class="gm-stat-sub">minimum extent</div>
      </div>
    </div>
  `;
}

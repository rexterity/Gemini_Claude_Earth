/**
 * NewsPanel — Renders RSS news feeds inside a draggable window.
 */

function timeSince(dateStr) {
  if (!dateStr) return '';
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
  return Math.floor(seconds / 86400) + 'd ago';
}

function sourceColor(source) {
  if (source.includes('Reuters')) return '#ff8c00';
  if (source.includes('BBC')) return '#bb1919';
  if (source.includes('Jazeera')) return '#fa9600';
  return '#40c0ff';
}

export function renderNewsPanel(articles) {
  if (!articles || articles.length === 0) {
    return '<div class="gm-panel-empty">Loading news feeds...</div>';
  }

  const items = articles.slice(0, 25).map(a => {
    const color = sourceColor(a.source);
    return `
      <div class="gm-feed-item gm-news-item">
        <div class="gm-feed-detail">
          <div class="gm-feed-title">
            <a href="${a.link}" target="_blank" rel="noopener">${a.title}</a>
          </div>
          <div class="gm-feed-meta">
            <span class="gm-source-tag" style="color:${color}">${a.source}</span>
            <span>${timeSince(a.pubDate)}</span>
          </div>
          ${a.description ? `<div class="gm-feed-desc">${a.description}</div>` : ''}
        </div>
      </div>`;
  }).join('');

  return `
    <div class="gm-panel-stats">
      <span class="gm-stat"><strong>${articles.length}</strong> articles</span>
      <span class="gm-stat">Sources: Reuters, BBC, Al Jazeera</span>
    </div>
    <div class="gm-feed-list">${items}</div>
  `;
}

/**
 * CryptoPanel — Renders cryptocurrency prices inside a draggable window.
 */

function formatPrice(price) {
  if (price >= 1000) return '$' + price.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (price >= 1) return '$' + price.toFixed(2);
  return '$' + price.toFixed(4);
}

function changeColor(change) {
  if (change > 0) return '#30ffb0';
  if (change < 0) return '#ff4040';
  return '#7a8fa6';
}

function coinIcon(id) {
  switch (id) {
    case 'bitcoin': return '\u20BF';
    case 'ethereum': return '\u039E';
    case 'solana': return 'SOL';
    case 'dogecoin': return '\uD83D\uDC36';
    case 'cardano': return 'ADA';
    default: return '\u25CF';
  }
}

export function renderCryptoPanel(coins) {
  if (!coins || coins.length === 0) {
    return '<div class="gm-panel-empty">Loading market data...</div>';
  }

  const items = coins.map(c => {
    const color = changeColor(c.change24h);
    const arrow = c.change24h > 0 ? '\u25B2' : c.change24h < 0 ? '\u25BC' : '\u25CF';
    return `
      <div class="gm-feed-item gm-crypto-item">
        <div class="gm-crypto-icon">${coinIcon(c.id)}</div>
        <div class="gm-feed-detail">
          <div class="gm-crypto-row">
            <span class="gm-crypto-name">${c.name}</span>
            <span class="gm-crypto-price">${formatPrice(c.price)}</span>
          </div>
          <div class="gm-crypto-change" style="color:${color}">
            ${arrow} ${Math.abs(c.change24h || 0).toFixed(2)}%
          </div>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="gm-panel-stats">
      <span class="gm-stat">Top Cryptocurrencies</span>
      <span class="gm-stat gm-stat-live">LIVE</span>
    </div>
    <div class="gm-feed-list gm-crypto-list">${items}</div>
  `;
}

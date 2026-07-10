// Sample data for standalone/preview mode.
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  { name: 'Samba OG Shoes', description: 'Iconic low-profile leather sneaker with a gum sole.', image_url: 'https://assets.adidas.com/images/w_383,h_383,f_auto,q_auto,fl_lossy,c_fill,g_auto/9b983d5bc09a4d4aba39a8bf011869ba_9366/Samba_OG_Shoes_White_B75806_00_plp_standard.jpg', price: '$180', category: 'Originals / Shoes' },
  { name: 'Adizero Adios Pro 4 Shoes', description: 'Elite carbon-plated racing shoe built for marathon speed.', image_url: 'https://assets.adidas.com/images/w_383,h_383,f_auto,q_auto,fl_lossy,c_fill,g_auto/7a6e3393a96e41e69faf8313fb271d1b_9366/Adizero_Adios_Pro_4_Shoes_White_KJ7036_00_plp_standard.jpg', price: '$360', category: 'Running Shoes' },
  { name: 'F50 Hyperfast Elite Firm Ground Football Boots', description: 'Lightweight firm-ground football boots engineered for explosive pace.', image_url: 'https://assets.adidas.com/images/w_383,h_383,f_auto,q_auto,fl_lossy,c_fill,g_auto/874a34f72a8f466fbf1643e6cd24940e_9366/F50_Hyperfast_Elite_Firm_Ground_Football_Boots_Pink_JR5386_HM1.jpg', price: '$350', category: 'Football Boots' },
  { name: 'Gazelle Indoor Shoes', description: 'Retro indoor-inspired suede sneaker with a slim silhouette.', image_url: 'https://assets.adidas.com/images/w_383,h_383,f_auto,q_auto,fl_lossy,c_fill,g_auto/ed07eaa2dcb94162b59a47fe8099b160_9366/Gazelle_Indoor_Shoes_Black_JI2060_00_plp_standard.jpg', price: '$200', category: 'Originals / Shoes' },
  { name: 'ADISTAR XLG 2.0 Shoes', description: 'Cushioned lifestyle running shoe with an oversized midsole.', image_url: 'https://assets.adidas.com/images/w_383,h_383,f_auto,q_auto,fl_lossy,c_fill,g_auto/ba23844cafc745528a2912cb3af9dafa_9366/ADISTAR_XLG_2.0_SHOES_White_KK2900_00_plp_standard.jpg', price: '$220', category: 'Lifestyle Shoes' },
  { name: 'Terrex Skychaser AX5 GORE-TEX Hiking Shoes', description: 'Waterproof GORE-TEX hiking shoe with grippy outsole for the trail.', image_url: 'https://assets.adidas.com/images/w_383,h_383,f_auto,q_auto,fl_lossy,c_fill,g_auto/b4a4076243de41f3a2880a4c168bf6df_9366/Terrex_Skychaser_AX5_GORE-TEX_Hiking_Shoes_Blue_KJ8938_00_plp_standard.jpg', price: '$200', category: 'Outdoor / Hiking Shoes' },
  { name: 'Dropset 4 Training Shoes', description: 'Stable, supportive training shoe designed for lifting and gym work.', image_url: 'https://assets.adidas.com/images/w_383,h_383,f_auto,q_auto,fl_lossy,c_fill,g_auto/96dca2b88abc4c0e8b0f0d571a532d83_9366/Dropset_4_Training_Shoes_Black_JR4673_HM1.jpg', price: '$200', category: 'Training Shoes' },
];

// Brand palette from BuildWidgetRequest — used to derive card info-strip background.
const PALETTE = ['#000000', '#ffffff', '#e32b2b'];
function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#', '');
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  if (hex.length !== 6) return null;
  let [r, g, b] = [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const lum = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const relLum = (r, g, b) => 0.2126 * lum(r) + 0.7152 * lum(g) + 0.0722 * lum(b);
  if (relLum(r, g, b) <= 0.12) return { bg: `#${hex}`, fg: '#ffffff' };
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (relLum(Math.round(r * m), Math.round(g * m), Math.round(b * m)) > 0.12) hi = m; else lo = m; }
  const dr = Math.round(r * lo), dg = Math.round(g * lo), db = Math.round(b * lo);
  return { bg: `#${dr.toString(16).padStart(2, '0')}${dg.toString(16).padStart(2, '0')}${db.toString(16).padStart(2, '0')}`, fg: '#ffffff' };
}
const theme = getThemedCardBg(PALETTE);

const CARD_COLORS = ['#378ef0', '#9256d9', '#0fb5ae', '#e68619', '#d83790', '#2dca72', '#4046ca', '#72b340'];

export default async function decorate(block, bridge) {
  let items;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      items = SAMPLE_DATA;
    } else {
      const _result = await bridge.toolResult;
      const structuredContent = _result?.structuredContent || _result;
      // structuredContent.deals — bare array outputSchema; key derived from actionName "get_current_deals"
      items = structuredContent?.deals || [];
    }
  } else {
    items = SAMPLE_DATA;
  }

  block.textContent = '';
  renderDeals(block, items, bridge);

  if (bridge) {
    bridge.reportSize(block.offsetWidth, block.offsetHeight);
    let resizeTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => bridge.reportSize(block.offsetWidth, block.offsetHeight), 150);
    });
    ro.observe(block);
  }
}

function renderDeals(block, items, bridge) {
  const wrapper = document.createElement('div');
  wrapper.className = 'deals-wrapper';

  const track = document.createElement('div');
  track.className = 'deals-track';

  items.slice(0, 8).forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'deal-card';
    card.style.background = theme?.bg ?? '#1a1a1a';
    card.style.color = theme?.fg ?? '#fff';

    const media = document.createElement('div');
    media.className = 'deal-media';

    const fallbackColor = CARD_COLORS[i % CARD_COLORS.length];
    const colorDiv = () => {
      const d = document.createElement('div');
      d.style.cssText = `width:100%;height:100%;background-color:${fallbackColor};`;
      return d;
    };
    if (item.image_url) {
      const img = document.createElement('img');
      img.src = item.image_url;
      img.alt = item.name || '';
      img.className = 'deal-img';
      img.onerror = () => img.parentNode.replaceChild(colorDiv(), img);
      media.appendChild(img);
    } else {
      media.appendChild(colorDiv());
    }

    if (item.discount_percentage) {
      const badge = document.createElement('span');
      badge.className = 'deal-badge';
      badge.textContent = item.discount_percentage;
      media.appendChild(badge);
    }
    card.appendChild(media);

    const info = document.createElement('div');
    info.className = 'deal-info';

    const name = document.createElement('h3');
    name.className = 'deal-name';
    name.textContent = item.name || '';
    info.appendChild(name);

    if (item.category) {
      const cat = document.createElement('span');
      cat.className = 'deal-category';
      cat.textContent = item.category;
      info.appendChild(cat);
    }

    const priceRow = document.createElement('div');
    priceRow.className = 'deal-price-row';
    if (item.original_price) {
      const orig = document.createElement('span');
      orig.className = 'deal-orig-price';
      orig.textContent = item.original_price;
      priceRow.appendChild(orig);
    }
    if (item.price) {
      const sale = document.createElement('span');
      sale.className = 'deal-sale-price';
      sale.textContent = item.price;
      priceRow.appendChild(sale);
    }
    info.appendChild(priceRow);

    const cta = document.createElement('button');
    cta.className = 'deal-cta';
    cta.type = 'button';
    cta.textContent = 'View Deal';
    if (bridge) {
      cta.addEventListener('click', () => {
        bridge.sendMessage(`Tell me more about ${item.name}`);
      });
    }
    info.appendChild(cta);

    card.appendChild(info);
    track.appendChild(card);
  });

  const fade = document.createElement('div');
  fade.className = 'deals-fade';
  fade.style.background = `linear-gradient(to right, transparent, ${theme?.bg ?? '#1a1a1a'}cc)`;

  const arrowLeft = document.createElement('button');
  arrowLeft.className = 'deals-arrow deals-arrow-left';
  arrowLeft.type = 'button';
  arrowLeft.setAttribute('aria-label', 'Scroll left');
  arrowLeft.textContent = '◀';

  const arrowRight = document.createElement('button');
  arrowRight.className = 'deals-arrow deals-arrow-right';
  arrowRight.type = 'button';
  arrowRight.setAttribute('aria-label', 'Scroll right');
  arrowRight.textContent = '▶';

  const cardStep = 236; // 220 card + 16 gap

  const updateArrows = () => {
    arrowLeft.style.display = track.scrollLeft > 4 ? 'flex' : 'none';
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    arrowRight.style.display = atEnd ? 'none' : 'flex';
    fade.style.display = atEnd ? 'none' : 'block';
  };
  arrowLeft.addEventListener('click', () => track.scrollBy({ left: -cardStep, behavior: 'smooth' }));
  arrowRight.addEventListener('click', () => track.scrollBy({ left: cardStep, behavior: 'smooth' }));
  track.addEventListener('scroll', updateArrows);

  wrapper.appendChild(track);
  wrapper.appendChild(fade);
  wrapper.appendChild(arrowLeft);
  wrapper.appendChild(arrowRight);
  block.appendChild(wrapper);

  requestAnimationFrame(updateArrows);
}

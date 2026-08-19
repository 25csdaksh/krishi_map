/**
 * KrishiSeva Clean Interactive Gujarat SVG Map Embed SDK
 * Standalone interactive SVG map of Gujarat (No pipeline dependency).
 */
(function() {
  const SCRIPT_HOST = (function() {
    const scripts = document.getElementsByTagName('script');
    for (let s of scripts) {
      if (s.src && (s.src.includes('map-embed.js') || s.src.includes('embed.js'))) {
        return s.src.substring(0, s.src.lastIndexOf('/'));
      }
    }
    return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'http://localhost:5000'
      : window.location.origin;
  })();

  function getDistrictColor(name) {
    if (!name) return '#d4a373';
    const n = name.toLowerCase().replace(/_/g, ' ').trim();
    if (n.includes('kutch')) return '#e9c46a';
    if (n === 'rajkot') return '#10b981';
    if (['amreli', 'bhavnagar', 'botad', 'devbhumi dwarka', 'gir somnath', 'jamnagar', 'junagadh', 'morbi', 'porbandar', 'surendranagar'].includes(n)) return '#4a2c1d';
    if (['banaskantha', 'patan', 'mehsana', 'sabarkantha', 'aravalli'].includes(n)) return '#d4a373';
    if (['ahmedabad', 'gandhinagar', 'kheda', 'anand', 'vadodara', 'panchmahal', 'dahod', 'mahisagar', 'chhota udaipur'].includes(n)) return '#e76f51';
    if (['surat', 'navsari', 'valsad', 'bharuch', 'narmada', 'tapi', 'dang'].includes(n)) return '#15803d';
    return '#d4a373';
  }

  function lightenHex(hex, percent) {
    try {
      const num = parseInt(hex.replace("#", ""), 16),
        amt = Math.round(2.55 * percent),
        R = (num >> 16) + amt,
        G = (num >> 8 & 0x00ff) + amt,
        B = (num & 0x0000ff) + amt;
      return "#" + (0x1000000 + (R < 255 ? (R < 0 ? 0 : R) : 255) * 0x10000 + (G < 255 ? (G < 0 ? 0 : G) : 255) * 0x100 + (B < 255 ? (B < 0 ? 0 : B) : 255)).toString(16).slice(1);
    } catch { return hex; }
  }

  async function initMapWidget() {
    const container = document.getElementById('krishiseva-map-widget') || document.getElementById('smart-krishi-map');
    if (!container) return;

    // Inject Styles & HTML Container (Clean map view, no pipeline)
    container.innerHTML = `
      <style>
        .ks-clean-wrap {
          font-family: 'Segoe UI', system-ui, sans-serif;
          background: #09241b;
          border: 1px solid rgba(52, 211, 153, 0.3);
          border-radius: 20px;
          padding: 24px;
          color: #f8fafc;
          box-shadow: 0 15px 35px rgba(0,0,0,0.35);
          max-width: 1100px;
          margin: 0 auto;
        }
        .ks-clean-header {
          text-align: center;
          margin-bottom: 20px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          padding-bottom: 12px;
        }
        .ks-clean-header h3 {
          margin: 0;
          color: #34d399;
          font-size: 1.4rem;
        }
        .ks-clean-layout {
          display: grid;
          grid-template-columns: 3.5fr 1.5fr;
          gap: 20px;
          align-items: start;
        }
        @media (max-width: 800px) {
          .ks-clean-layout { grid-template-columns: 1fr; }
        }
        .ks-clean-map-card {
          background: rgba(16, 40, 32, 0.8);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          padding: 20px;
          text-align: center;
          position: relative;
        }
        .ks-clean-map-card svg {
          width: 100%;
          height: auto;
          max-height: 520px;
        }
        .district-path {
          stroke: rgba(255, 255, 255, 0.35);
          stroke-width: 1.5;
          cursor: pointer;
          transition: fill 0.25s ease, stroke 0.25s ease;
        }
        .ks-clean-info-card {
          background: rgba(16, 40, 32, 0.9);
          border: 1px solid rgba(52, 211, 153, 0.2);
          border-radius: 16px;
          padding: 20px;
        }
        .ks-tooltip {
          position: absolute;
          background: #111827;
          color: #fff;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 0.82rem;
          pointer-events: none;
          display: none;
          z-index: 100;
          border: 1px solid #374151;
        }
      </style>

      <div class="ks-clean-wrap">
        <div class="ks-clean-header">
          <h3>🌱 Gujarat Interactive Vector SVG Map</h3>
        </div>

        <div class="ks-clean-layout">
          <div class="ks-clean-map-card" id="ks-clean-svg-holder">
            <p style="color: #94a3b8; margin-top: 120px;">Loading Gujarat Map SVG...</p>
            <div class="ks-tooltip" id="ks-clean-tooltip"></div>
          </div>

          <div class="ks-clean-info-card" id="ks-clean-info-card">
            <h4 style="color: #34d399; margin: 0 0 10px 0; font-size: 1.1rem;">📍 Gujarat State Map</h4>
            <p style="color: #94a3b8; font-size: 0.9rem;">Hover or click on any district on the map to explore district details.</p>
          </div>
        </div>
      </div>
    `;

    // Fetch SVG Map
    try {
      const svgRes = await fetch(`${SCRIPT_HOST}/maps/gujarat.svg`);
      const svgText = await svgRes.text();
      const holder = document.getElementById('ks-clean-svg-holder');
      holder.innerHTML = svgText + '<div class="ks-tooltip" id="ks-clean-tooltip"></div>';
      const tooltip = document.getElementById('ks-clean-tooltip');

      let districtsData = [];
      try {
        const dRes = await fetch(`${SCRIPT_HOST}/api/districts`);
        const dJson = await dRes.json();
        if (dJson.success) districtsData = dJson.data;
      } catch (e) {}

      const paths = holder.querySelectorAll('.district-path');
      paths.forEach(path => {
        const dName = (path.getAttribute('data-name') || path.id || '').replace(/_/g, ' ').trim();
        const baseColor = getDistrictColor(dName);
        path.style.fill = baseColor;
        path.setAttribute('data-default-fill', baseColor);

        path.addEventListener('mousemove', (e) => {
          path.style.fill = lightenHex(baseColor, 25);
          path.style.stroke = '#ffffff';
          path.style.strokeWidth = '3px';
          
          if (tooltip) {
            tooltip.style.display = 'block';
            tooltip.style.left = `${e.offsetX + 10}px`;
            tooltip.style.top = `${e.offsetY - 25}px`;
            tooltip.innerText = dName;
          }
        });

        path.addEventListener('mouseout', () => {
          path.style.fill = baseColor;
          path.style.stroke = 'rgba(255, 255, 255, 0.35)';
          path.style.strokeWidth = '1.5px';
          if (tooltip) tooltip.style.display = 'none';
        });

        path.addEventListener('click', () => {
          showDistrictDetails(dName, districtsData);
        });
      });
    } catch (err) {
      console.error('Failed to load map SVG:', err);
    }
  }

  function showDistrictDetails(dName, districtsData) {
    const card = document.getElementById('ks-clean-info-card');
    const match = districtsData.find(d => d.name && d.name.toLowerCase() === dName.toLowerCase());

    card.innerHTML = `
      <h4 style="color: #34d399; margin: 0 0 10px 0; font-size: 1.25rem;">📍 ${dName}</h4>
      <p style="font-size: 0.88rem; color: #cbd5e1; margin-bottom: 8px;"><strong>Region:</strong> ${match ? match.region : 'Gujarat'}</p>
      <p style="font-size: 0.88rem; color: #cbd5e1; margin-bottom: 8px;"><strong>Soil Type:</strong> ${match ? match.soilType : 'Soil Profile Available'}</p>
      <p style="font-size: 0.88rem; color: #cbd5e1; margin-bottom: 8px;"><strong>Main Crops:</strong> ${match ? match.mainCrops : 'Wheat, Cotton, Paddy'}</p>
      <p style="font-size: 0.88rem; color: #cbd5e1; margin-bottom: 8px;"><strong>Irrigation:</strong> ${match ? match.irrigation : 'Drip & Canal'}</p>
      ${match && match.rainfall ? `<p style="font-size: 0.88rem; color: #cbd5e1;"><strong>Avg Rainfall:</strong> ${match.rainfall}</p>` : ''}
    `;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMapWidget);
  } else {
    initMapWidget();
  }
})();

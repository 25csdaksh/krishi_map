/**
 * Smart Krishi Soil Advisory Web Widget
 * Easily embed Smart Krishi pipeline and advisory directly inside any website.
 */
(function() {
  const SCRIPT_HOST = (function() {
    const scripts = document.getElementsByTagName('script');
    for (let s of scripts) {
      if (s.src && s.src.includes('embed.js')) {
        return s.src.replace('/embed.js', '');
      }
    }
    return 'http://localhost:5000';
  })();

  function initWidget() {
    const container = document.getElementById('smart-krishi-widget');
    if (!container) return;

    const district = container.getAttribute('data-district') || 'Ahmedabad';

    container.innerHTML = `
      <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 500px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; background: #ffffff; box-shadow: 0 10px 25px rgba(0,0,0,0.08);">
        <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #16a34a; padding-bottom: 10px; margin-bottom: 15px;">
          <h3 style="margin: 0; color: #15803d; font-size: 1.25rem;">🌱 Smart Krishi Advisory</h3>
          <span style="font-size: 0.8rem; background: #dcfce7; color: #166534; padding: 3px 8px; border-radius: 12px; font-weight: bold;">Live Pipeline</span>
        </div>
        <p style="font-size: 0.9rem; color: #475569; margin-bottom: 15px;">Calculate automated Soil Health & Fertilizer Recommendations for <strong>${district}</strong>.</p>
        
        <form id="sk-widget-form">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;">
            <div>
              <label style="font-size: 0.8rem; font-weight: bold; color: #334155;">Nitrogen (kg/ha)</label>
              <input type="number" id="sk-n" value="120" style="width: 100%; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px;" />
            </div>
            <div>
              <label style="font-size: 0.8rem; font-weight: bold; color: #334155;">Phosphorus (kg/ha)</label>
              <input type="number" id="sk-p" value="45" style="width: 100%; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px;" />
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 15px;">
            <div>
              <label style="font-size: 0.8rem; font-weight: bold; color: #334155;">Potassium (kg/ha)</label>
              <input type="number" id="sk-k" value="160" style="width: 100%; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px;" />
            </div>
            <div>
              <label style="font-size: 0.8rem; font-weight: bold; color: #334155;">pH Level</label>
              <input type="number" step="0.1" id="sk-ph" value="7.2" style="width: 100%; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px;" />
            </div>
          </div>
          
          <button type="submit" style="width: 100%; background: #16a34a; color: white; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer; transition: background 0.2s;">
            Run Automated Pipeline Report
          </button>
        </form>

        <div id="sk-widget-output" style="margin-top: 15px; display: none;"></div>
      </div>
    `;

    document.getElementById('sk-widget-form').addEventListener('submit', async function(e) {
      e.preventDefault();
      const outputDiv = document.getElementById('sk-widget-output');
      outputDiv.style.display = 'block';
      outputDiv.innerHTML = '<p style="color: #64748b; font-size: 0.85rem; text-align: center;">⚡ Running soil analysis pipeline...</p>';

      const payload = {
        districtName: district,
        nitrogen: document.getElementById('sk-n').value,
        phosphorus: document.getElementById('sk-p').value,
        potassium: document.getElementById('sk-k').value,
        ph: document.getElementById('sk-ph').value
      };

      try {
        const response = await fetch(`${SCRIPT_HOST}/api/pipeline/soil-advisory`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const json = await response.json();
        
        if (json.success && json.data) {
          const res = json.data;
          const scoreColor = res.soilHealthScore > 75 ? '#15803d' : res.soilHealthScore > 50 ? '#ca8a04' : '#dc2626';
          
          outputDiv.innerHTML = `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-top: 10px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: bold; color: #1e293b;">Soil Health Score</span>
                <span style="font-weight: bold; font-size: 1.1rem; color: ${scoreColor};">${res.soilHealthScore}/100</span>
              </div>
              <hr style="margin: 8px 0; border: 0; border-top: 1px solid #e2e8f0;">
              <p style="margin: 4px 0; font-size: 0.85rem;"><strong>Recommended Dosage:</strong></p>
              <ul style="margin: 0; padding-left: 20px; font-size: 0.8rem; color: #334155;">
                ${res.recommendations.fertilizerDosage.map(f => `<li>${f.name}: ${f.dose}</li>`).join('')}
              </ul>
              <p style="margin: 8px 0 4px 0; font-size: 0.85rem;"><strong>Recommended Crops:</strong> ${res.cropAdvisory.recommendedCrops.join(', ')}</p>
            </div>
          `;
        } else {
          outputDiv.innerHTML = '<p style="color: #ef4444; font-size: 0.85rem;">Failed to process pipeline.</p>';
        }
      } catch (err) {
        outputDiv.innerHTML = '<p style="color: #ef4444; font-size: 0.85rem;">Error connecting to Smart Krishi pipeline API.</p>';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidget);
  } else {
    initWidget();
  }
})();

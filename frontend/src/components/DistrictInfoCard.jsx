import React, { useState } from 'react';
import { GUJARATI_NAMES, getSoilColor } from '../utils/districtData';
import { 
  Compass, 
  Layers, 
  Beaker, 
  Sprout, 
  CloudRain, 
  Thermometer, 
  Droplets, 
  Waves, 
  Leaf, 
  Award, 
  Info,
  Printer,
  Share2,
  CheckCircle2,
  Sliders,
  ShieldCheck
} from 'lucide-react';
import './DistrictInfoCard.css';

// Check if color is dark to determine text contrast
const isColorDark = (hex) => {
  return hex === '#4a3728' || hex === '#2b633a' || hex === '#bd5446';
};

// Helper to extract first numeric value from pH string like "7.2 - 7.8" -> 7.5
const parsePhValue = (phStr) => {
  if (!phStr) return 7.0;
  const matches = phStr.match(/[\d.]+/g);
  if (!matches) return 7.0;
  if (matches.length >= 2) {
    return (parseFloat(matches[0]) + parseFloat(matches[1])) / 2;
  }
  return parseFloat(matches[0]) || 7.0;
};

// Helper for NPK Level percentage bar
const getNpkPercent = (valStr) => {
  if (!valStr) return 50;
  const v = String(valStr).toLowerCase();
  if (v.includes('very low')) return 15;
  if (v.includes('low')) return 35;
  if (v.includes('medium')) return 65;
  if (v.includes('high')) return 90;
  return 50;
};

function DistrictInfoCard({ selectedDistrict }) {
  const [copied, setCopied] = useState(false);

  if (!selectedDistrict) {
    return (
      <div className="card-empty-state glass-card">
        <div className="empty-icon-wrapper">
          <Info size={44} className="empty-icon" />
        </div>
        <h3 className="empty-title">Select a District on Map</h3>
        <p className="empty-text">
          Click any district on the Gujarat map above or search in the top search bar to view soil composition, NPK levels, main crops, and climate parameters.
        </p>
      </div>
    );
  }

  // Fallback helper
  const getVal = (val) => (val && String(val).trim() ? val : "Not Available");

  const nameEn = getVal(selectedDistrict.name);
  const nameGu = GUJARATI_NAMES[nameEn] || '';
  const soilColor = getSoilColor(selectedDistrict.soilType);
  const darkText = !isColorDark(soilColor);
  const textColor = darkText ? '#102820' : '#eae3c9';
  const labelColor = darkText ? 'rgba(16, 40, 32, 0.75)' : 'rgba(234, 227, 201, 0.75)';
  const iconBg = darkText ? 'rgba(16, 40, 32, 0.12)' : 'rgba(255, 255, 255, 0.15)';

  // Calculate pH meter position (range 4 to 10 pH)
  const phVal = parsePhValue(selectedDistrict.soilPh);
  const phPercent = Math.min(Math.max(((phVal - 4) / 6) * 100, 5), 95);

  // Split main crops into array chips
  const cropList = selectedDistrict.mainCrops
    ? selectedDistrict.mainCrops.split(',').map((c) => c.trim())
    : [];

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // Share function
  const handleShare = () => {
    const summaryText = `${selectedDistrict.name} (${nameGu}) District Agricultural Profile:\n- Soil: ${selectedDistrict.soilType}\n- Soil pH: ${selectedDistrict.soilPh}\n- Main Crops: ${selectedDistrict.mainCrops}\n- Recommended Fertilizer: ${selectedDistrict.recommendedFertilizer}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="district-info-card glass-card fade-in" id="district-report">
      {/* Header */}
      <div className="card-header">
        <div className="header-top-meta">
          <span className="header-badge">
            <ShieldCheck size={13} /> Verified Soil Profile
          </span>
          <div className="header-actions">
            <button className="action-btn" onClick={handleShare} title="Share Details">
              {copied ? <CheckCircle2 size={15} className="copied-icon" /> : <Share2 size={15} />}
              <span>{copied ? 'Copied!' : 'Share'}</span>
            </button>
            <button className="action-btn print-btn" onClick={handlePrint} title="Print Report">
              <Printer size={15} />
              <span>Print</span>
            </button>
          </div>
        </div>

        <div className="header-title-block">
          <h2 className="district-title">
            {nameEn}
            {nameGu && <span className="district-title-gu">({nameGu})</span>}
          </h2>
          <div className="region-badge">
            <Compass size={14} />
            <span>{getVal(selectedDistrict.region)}</span>
          </div>
        </div>
      </div>

      <div className="card-body">
        {/* SECTION 1: Soil Properties & NPK */}
        <div className="card-section">
          <div className="section-header">
            <h3 className="section-title">
              <Layers size={17} className="sec-icon" /> Soil Composition & NPK Levels
            </h3>
          </div>

          <div className="soil-top-grid">
            {/* Soil Type Banner */}
            <div 
              className="soil-type-card"
              style={{ backgroundColor: soilColor, color: textColor }}
            >
              <div className="soil-icon-box" style={{ backgroundColor: iconBg, color: textColor }}>
                <Layers size={22} />
              </div>
              <div className="soil-content">
                <span className="soil-label" style={{ color: labelColor }}>Soil Type (જમીનનો પ્રકાર)</span>
                <span className="soil-val" style={{ color: textColor }}>{getVal(selectedDistrict.soilType)}</span>
              </div>
            </div>

            {/* pH Meter Card */}
            <div className="ph-meter-card">
              <div className="ph-header">
                <div className="ph-title">
                  <Beaker size={16} className="ph-icon" />
                  <span>Soil pH (જમીન pH)</span>
                </div>
                <span className="ph-badge">{getVal(selectedDistrict.soilPh)}</span>
              </div>
              
              {/* Visual Gauge Scale */}
              <div className="ph-gauge-wrapper">
                <div className="ph-gauge-track">
                  <div 
                    className="ph-gauge-marker"
                    style={{ left: `${phPercent}%` }}
                    title={`pH ~ ${phVal.toFixed(1)}`}
                  ></div>
                </div>
                <div className="ph-gauge-labels">
                  <span className="ph-lbl acidic">Acidic (&lt;6.5)</span>
                  <span className="ph-lbl neutral">Neutral (6.5-7.5)</span>
                  <span className="ph-lbl alkaline">Alkaline (&gt;7.5)</span>
                </div>
              </div>
            </div>
          </div>

          {/* NPK Parameters Bar Meter */}
          <div className="npk-panel">
            <div className="npk-panel-header">
              <span className="npk-panel-title">
                <Sliders size={14} /> NPK Nutrient Balance Gauge
              </span>
            </div>
            <div className="npk-bars-grid">
              {/* Nitrogen */}
              <div className="npk-item">
                <div className="npk-item-info">
                  <span className="npk-elem">Nitrogen (N)</span>
                  <span className={`npk-badge ${String(selectedDistrict.nitrogen).toLowerCase().replace(' ', '-')}`}>
                    {getVal(selectedDistrict.nitrogen)}
                  </span>
                </div>
                <div className="npk-meter-track">
                  <div 
                    className={`npk-meter-fill ${String(selectedDistrict.nitrogen).toLowerCase().replace(' ', '-')}`}
                    style={{ width: `${getNpkPercent(selectedDistrict.nitrogen)}%` }}
                  ></div>
                </div>
              </div>

              {/* Phosphorus */}
              <div className="npk-item">
                <div className="npk-item-info">
                  <span className="npk-elem">Phosphorus (P)</span>
                  <span className={`npk-badge ${String(selectedDistrict.phosphorus).toLowerCase().replace(' ', '-')}`}>
                    {getVal(selectedDistrict.phosphorus)}
                  </span>
                </div>
                <div className="npk-meter-track">
                  <div 
                    className={`npk-meter-fill ${String(selectedDistrict.phosphorus).toLowerCase().replace(' ', '-')}`}
                    style={{ width: `${getNpkPercent(selectedDistrict.phosphorus)}%` }}
                  ></div>
                </div>
              </div>

              {/* Potassium */}
              <div className="npk-item">
                <div className="npk-item-info">
                  <span className="npk-elem">Potassium (K)</span>
                  <span className={`npk-badge ${String(selectedDistrict.potassium).toLowerCase().replace(' ', '-')}`}>
                    {getVal(selectedDistrict.potassium)}
                  </span>
                </div>
                <div className="npk-meter-track">
                  <div 
                    className={`npk-meter-fill ${String(selectedDistrict.potassium).toLowerCase().replace(' ', '-')}`}
                    style={{ width: `${getNpkPercent(selectedDistrict.potassium)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Agriculture & Crops */}
        <div className="card-section">
          <div className="section-header">
            <h3 className="section-title">
              <Sprout size={17} className="sec-icon" /> Agriculture & Farming Recommendations
            </h3>
          </div>

          <div className="agri-grid">
            {/* Crops Tag Cloud */}
            <div className="agri-card">
              <div className="agri-card-head">
                <Sprout size={16} className="head-ic green" />
                <span>Primary Crops (મુખ્ય પાકો)</span>
              </div>
              <div className="crop-chips-cloud">
                {cropList.length > 0 ? (
                  cropList.map((crop, i) => (
                    <span key={i} className="crop-chip">
                      <Leaf size={12} /> {crop}
                    </span>
                  ))
                ) : (
                  <span className="crop-chip">{getVal(selectedDistrict.mainCrops)}</span>
                )}
              </div>
            </div>

            {/* Irrigation */}
            <div className="agri-card">
              <div className="agri-card-head">
                <Waves size={16} className="head-ic blue" />
                <span>Irrigation Facilities (સિંચાઈ પદ્ધતિ)</span>
              </div>
              <p className="agri-card-text">{getVal(selectedDistrict.irrigation)}</p>
            </div>
          </div>

          {/* Fertilizer Recommendation Banner */}
          <div className="fertilizer-banner">
            <div className="fert-icon-box">
              <Leaf size={20} />
            </div>
            <div className="fert-content">
              <span className="fert-title">Recommended Fertilizer Regimen (ખાતર ભલામણ)</span>
              <span className="fert-text">{getVal(selectedDistrict.recommendedFertilizer)}</span>
            </div>
          </div>
        </div>

        {/* SECTION 3: Climate & Environment */}
        <div className="card-section">
          <div className="section-header">
            <h3 className="section-title">
              <CloudRain size={17} className="sec-icon" /> Climate & Environmental Factors
            </h3>
          </div>

          <div className="climate-grid">
            {/* Rainfall */}
            <div className="climate-card">
              <div className="cl-ic-box blue">
                <CloudRain size={20} />
              </div>
              <div className="cl-info">
                <span className="cl-lbl">Annual Rainfall</span>
                <span className="cl-val">{getVal(selectedDistrict.rainfall)}</span>
              </div>
            </div>

            {/* Temperature */}
            <div className="climate-card">
              <div className="cl-ic-box orange">
                <Thermometer size={20} />
              </div>
              <div className="cl-info">
                <span className="cl-lbl">Temperature Range</span>
                <span className="cl-val">{getVal(selectedDistrict.temperature)}</span>
              </div>
            </div>

            {/* Humidity */}
            <div className="climate-card">
              <div className="cl-ic-box sky">
                <Droplets size={20} />
              </div>
              <div className="cl-info">
                <span className="cl-lbl">Humidity Range</span>
                <span className="cl-val">{getVal(selectedDistrict.humidity)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: Government Schemes */}
        {selectedDistrict.governmentScheme && (
          <div className="card-section scheme-card-section">
            <div className="scheme-banner">
              <div className="scheme-icon-box">
                <Award size={22} />
              </div>
              <div className="scheme-content">
                <span className="scheme-label">Key Government Welfare Scheme (સરકારી યોજના)</span>
                <span className="scheme-val">{getVal(selectedDistrict.governmentScheme)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DistrictInfoCard;

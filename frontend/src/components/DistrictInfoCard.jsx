import React from 'react';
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
  ChevronRight
} from 'lucide-react';
import './DistrictInfoCard.css';

// Helper to determine the default soil color based on the soil type
const getSoilColor = (soilType) => {
  if (!soilType) return '#4a5568';
  const type = soilType.toLowerCase();
  
  if (type.includes('black') || type.includes('clayey')) {
    return '#4a3728'; // Dark Brownish Black Soil Color
  }
  if (type.includes('alluvial') || type.includes('goradu')) {
    return '#cca46a'; // Alluvial Golden Sandy Clay Color
  }
  if (type.includes('sandy') || type.includes('desert') || type.includes('saline')) {
    return '#ebd18a'; // Desert Sandy Yellow Color
  }
  if (type.includes('red') || type.includes('lateritic') || type.includes('gravelly')) {
    return '#bd5446'; // Reddish Terracotta Color
  }
  if (type.includes('forest')) {
    return '#2b633a'; // Rich Forest Green Color
  }
  return '#10b981'; // Default Agriculture Green
};

// Check if color is dark to determine if text should be light or dark
const isColorDark = (hex) => {
  return hex === '#4a3728' || hex === '#2b633a' || hex === '#bd5446';
};

function DistrictInfoCard({ selectedDistrict }) {
  if (!selectedDistrict) {
    return (
      <div className="card-empty-state glass-card">
        <div className="empty-icon-wrapper">
          <Info size={40} className="empty-icon" />
        </div>
        <p className="empty-text">Click on any district to view its information.</p>
      </div>
    );
  }

  // Helper to fallback to "Not Available" if value is missing/falsy
  const getVal = (val) => (val && String(val).trim() ? val : "Not Available");

  // Determine dynamic styling variables for the Soil Type box
  const soilColor = getSoilColor(selectedDistrict.soilType);
  const darkText = !isColorDark(soilColor);
  const textColor = darkText ? '#102820' : '#eae3c9';
  const labelColor = darkText ? 'rgba(16, 40, 32, 0.7)' : 'rgba(234, 227, 201, 0.7)';
  const iconBg = darkText ? 'rgba(16, 40, 32, 0.1)' : 'rgba(255, 255, 255, 0.15)';

  return (
    <div className="district-info-card glass-card fade-in">
      <div className="card-header">
        <div className="header-badge">District Details</div>
        <h2 className="district-title">{getVal(selectedDistrict.name)}</h2>
        <div className="region-badge">
          <Compass size={14} />
          <span>{getVal(selectedDistrict.region)}</span>
        </div>
      </div>

      <div className="card-body-scroll">
        {/* Soil Section */}
        <div className="card-section">
          <h3 className="section-title">Soil Properties</h3>
          <div className="grid-details">
            <div 
              className="detail-item"
              style={{ backgroundColor: soilColor, color: textColor, border: 'none' }}
            >
              <div 
                className="detail-icon-box"
                style={{ backgroundColor: iconBg, color: textColor }}
              >
                <Layers size={18} />
              </div>
              <div className="detail-content">
                <span className="detail-label" style={{ color: labelColor }}>Soil Type</span>
                <span className="detail-value" style={{ color: textColor }}>{getVal(selectedDistrict.soilType)}</span>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon-box green">
                <Beaker size={18} />
              </div>
              <div className="detail-content">
                <span className="detail-label">Soil pH</span>
                <span className="detail-value">{getVal(selectedDistrict.soilPh)}</span>
              </div>
            </div>
          </div>

          {/* NPK parameters */}
          <div className="npk-container">
            <h4 className="npk-title">NPK Levels</h4>
            <div className="npk-grid">
              <div className="npk-bar-item">
                <span className="npk-label">Nitrogen (N)</span>
                <span className={`npk-value ${String(selectedDistrict.nitrogen).toLowerCase().replace(' ', '-')}`}>
                  {getVal(selectedDistrict.nitrogen)}
                </span>
              </div>
              <div className="npk-bar-item">
                <span className="npk-label">Phosphorus (P)</span>
                <span className={`npk-value ${String(selectedDistrict.phosphorus).toLowerCase().replace(' ', '-')}`}>
                  {getVal(selectedDistrict.phosphorus)}
                </span>
              </div>
              <div className="npk-bar-item">
                <span className="npk-label">Potassium (K)</span>
                <span className={`npk-value ${String(selectedDistrict.potassium).toLowerCase().replace(' ', '-')}`}>
                  {getVal(selectedDistrict.potassium)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Crops & Agriculture */}
        <div className="card-section">
          <h3 className="section-title">Agriculture</h3>
          <div className="details-list">
            <div className="detail-item-horizontal">
              <div className="detail-icon-box green">
                <Sprout size={18} />
              </div>
              <div className="detail-content">
                <span className="detail-label">Main Crops</span>
                <span className="detail-value">{getVal(selectedDistrict.mainCrops)}</span>
              </div>
            </div>

            <div className="detail-item-horizontal">
              <div className="detail-icon-box green">
                <Waves size={18} />
              </div>
              <div className="detail-content">
                <span className="detail-label">Irrigation</span>
                <span className="detail-value">{getVal(selectedDistrict.irrigation)}</span>
              </div>
            </div>

            <div className="detail-item-horizontal">
              <div className="detail-icon-box green">
                <Leaf size={18} />
              </div>
              <div className="detail-content">
                <span className="detail-label">Recommended Fertilizer</span>
                <span className="detail-value">{getVal(selectedDistrict.recommendedFertilizer)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Climate */}
        <div className="card-section">
          <h3 className="section-title">Climate</h3>
          <div className="grid-details">
            <div className="detail-item">
              <div className="detail-icon-box blue">
                <CloudRain size={18} />
              </div>
              <div className="detail-content">
                <span className="detail-label">Rainfall</span>
                <span className="detail-value">{getVal(selectedDistrict.rainfall)}</span>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon-box orange">
                <Thermometer size={18} />
              </div>
              <div className="detail-content">
                <span className="detail-label">Temperature</span>
                <span className="detail-value">{getVal(selectedDistrict.temperature)}</span>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon-box sky">
                <Droplets size={18} />
              </div>
              <div className="detail-content">
                <span className="detail-label">Humidity</span>
                <span className="detail-value">{getVal(selectedDistrict.humidity)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Government Section */}
        {selectedDistrict.governmentScheme && (
          <div className="card-section scheme-section">
            <div className="detail-item-horizontal">
              <div className="detail-icon-box gold">
                <Award size={18} />
              </div>
              <div className="detail-content">
                <span className="detail-label">Government Scheme Initiative</span>
                <span className="detail-value scheme-highlight">{getVal(selectedDistrict.governmentScheme)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DistrictInfoCard;

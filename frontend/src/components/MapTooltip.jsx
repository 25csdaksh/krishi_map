import React from 'react';
import { GUJARATI_NAMES, getSoilColor } from '../utils/districtData';
import { Compass, Layers, Sprout } from 'lucide-react';
import './MapTooltip.css';

function MapTooltip({ data, position }) {
  if (!data || !position) return null;

  const gujaratiName = GUJARATI_NAMES[data.name] || '';
  const soilColor = getSoilColor(data.soilType);

  return (
    <div 
      className="map-tooltip glass-card"
      style={{
        left: `${position.x + 16}px`,
        top: `${position.y - 10}px`
      }}
    >
      <div className="tooltip-header">
        <div className="tooltip-title">
          <span className="name-en">{data.name}</span>
          {gujaratiName && <span className="name-gu">({gujaratiName})</span>}
        </div>
        <span className="tooltip-region">
          <Compass size={12} /> {data.region || 'Gujarat'}
        </span>
      </div>

      <div className="tooltip-body">
        <div className="tooltip-item">
          <span className="tooltip-dot" style={{ backgroundColor: soilColor }}></span>
          <span className="tooltip-label"><Layers size={12} /> Soil:</span>
          <span className="tooltip-val">{data.soilType || 'N/A'}</span>
        </div>
        {data.mainCrops && (
          <div className="tooltip-item">
            <span className="tooltip-icon"><Sprout size={12} /></span>
            <span className="tooltip-label">Crops:</span>
            <span className="tooltip-val crop-text">{data.mainCrops}</span>
          </div>
        )}
      </div>

      <div className="tooltip-footer">
        <span>Click to inspect district details</span>
      </div>
    </div>
  );
}

export default MapTooltip;

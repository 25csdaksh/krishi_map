import React, { useEffect, useState, useRef } from 'react';
import axiosInstance from '../api/axiosInstance';
import DistrictInfoCard from '../components/DistrictInfoCard';
import './MapPage.css';

// Helper to determine default soil color based on soil type
const getSoilColor = (soilType) => {
  if (!soilType) return '#4a5568';
  const type = soilType.toLowerCase();
  
  if (type.includes('black') || type.includes('clayey')) {
    return '#4a3728'; // Dark Brownish Black Soil
  }
  if (type.includes('alluvial') || type.includes('goradu')) {
    return '#cca46a'; // Alluvial Golden Sandy Clay
  }
  if (type.includes('sandy') || type.includes('desert') || type.includes('saline')) {
    return '#ebd18a'; // Desert Sandy Yellow
  }
  if (type.includes('red') || type.includes('lateritic') || type.includes('gravelly')) {
    return '#bd5446'; // Red Terracotta
  }
  if (type.includes('forest')) {
    return '#2b633a'; // Forest Green
  }
  return '#10b981'; // Default Agriculture Green
};

// Helper to lighten hex color for hover effect
const lightenColor = (hex, percent) => {
  const num = parseInt(hex.replace("#", ""), 16),
    amt = Math.round(2.55 * percent),
    R = (num >> 16) + amt,
    G = (num >> 8 & 0x00ff) + amt,
    B = (num & 0x0000ff) + amt;
  return (
    "#" +
    (
      0x1000000 +
      (R < 255 ? (R < 0 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 0 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 0 ? 0 : B) : 255)
    )
      .toString(16)
      .slice(1)
  );
};

// Map Legend Categories list
const legendItems = [
  { color: '#4a3728', labelEn: 'Black Soil', labelGu: 'કાળી જમીન' },
  { color: '#cca46a', labelEn: 'Alluvial Soil', labelGu: 'કાંપની જમીન' },
  { color: '#ebd18a', labelEn: 'Sandy Soil', labelGu: 'રેતાળ જમીન' },
  { color: '#bd5446', labelEn: 'Red Soil', labelGu: 'લાલ જમીન' },
  { color: '#2b633a', labelEn: 'Forest Soil', labelGu: 'જંગલ જમીન' },
];

function MapPage() {
  const [svgContent, setSvgContent] = useState('');
  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [loading, setLoading] = useState(true);
  const mapContainerRef = useRef(null);
  const cardRef = useRef(null);

  // Load districts database and SVG map on mount
  useEffect(() => {
    const timestamp = Date.now();

    // 1. Try Express Backend API first
    axiosInstance.get('/districts')
      .then((res) => {
        if (res.data && res.data.success && Array.isArray(res.data.data)) {
          setDistricts(res.data.data);
        } else {
          throw new Error('Invalid backend response');
        }
      })
      .catch(() => {
        // Fallback static JSON loader
        fetch(`/data/districts.json?t=${timestamp}`)
          .then((res) => res.json())
          .then((data) => setDistricts(data))
          .catch((err) => console.error('Districts load error:', err));
      });

    // 2. Load SVG Map
    fetch(`/maps/gujarat.svg?t=${timestamp}`)
      .then((res) => res.text())
      .then((svgText) => {
        setSvgContent(svgText);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Map SVG load error:', err);
        setLoading(false);
      });
  }, []);

  // Unified Effect: Color districts by soil type and sync active selection
  useEffect(() => {
    if (!mapContainerRef.current || districts.length === 0) return;

    const paths = mapContainerRef.current.querySelectorAll('.district-path');
    paths.forEach((path) => {
      try {
        const districtName = (path.getAttribute('data-name') || path.id || '').replace(/_/g, ' ').trim();
        if (!districtName) return;

        const isSelected = selectedDistrict && selectedDistrict.name && selectedDistrict.name.toLowerCase() === districtName.toLowerCase();

        const foundDistrict = districts.find(
          (d) => {
            if (!d) return false;
            if (typeof d === 'string') {
              return d.toLowerCase() === districtName.toLowerCase();
            }
            return d.name && d.name.toLowerCase() === districtName.toLowerCase();
          }
        );

        if (foundDistrict) {
          const soilTypeStr = typeof foundDistrict === 'string' ? '' : foundDistrict.soilType;
          const defaultColor = getSoilColor(soilTypeStr);
          path.setAttribute('data-default-fill', defaultColor);

          if (isSelected) {
            path.classList.add('active-district');
            path.style.fill = defaultColor; // Retain soil color
            path.style.stroke = '#ffffff';
            path.style.strokeWidth = '3px';
          } else {
            path.classList.remove('active-district');
            path.style.fill = defaultColor;
            path.style.stroke = '';
            path.style.strokeWidth = '';
          }
        }
      } catch (err) {
        console.error('Path styling error:', err);
      }
    });
  }, [selectedDistrict, svgContent, districts]);

  // Click Handler
  const handleMapClick = (event) => {
    const path = event.target.closest('.district-path');
    if (!path) return;

    const districtName = (path.getAttribute('data-name') || path.id || '').replace(/_/g, ' ').trim();
    if (!districtName) return;

    const foundDistrict = districts.find(
      (d) => {
        if (!d) return false;
        if (typeof d === 'string') {
          return d.toLowerCase() === districtName.toLowerCase();
        }
        return d.name && d.name.toLowerCase() === districtName.toLowerCase();
      }
    );

    if (foundDistrict) {
      if (typeof foundDistrict === 'string') {
        setSelectedDistrict({
          name: foundDistrict,
          region: 'Not Available',
          soilType: 'Not Available',
          soilPh: 'Not Available',
          nitrogen: 'Not Available',
          phosphorus: 'Not Available',
          potassium: 'Not Available',
          mainCrops: 'Not Available',
          rainfall: 'Not Available',
          temperature: 'Not Available',
          humidity: 'Not Available',
          irrigation: 'Not Available',
          recommendedFertilizer: 'Not Available',
          governmentScheme: 'Not Available'
        });
      } else {
        setSelectedDistrict(foundDistrict);
      }

      // Smooth scroll to card
      setTimeout(() => {
        cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  // MouseOver Handler
  const handleMapMouseOver = (event) => {
    const path = event.target.closest('.district-path');
    if (!path) return;

    const districtName = (path.getAttribute('data-name') || path.id || '').replace(/_/g, ' ').trim();
    if (!districtName) return;
    
    const foundDistrict = districts.find(
      (d) => {
        if (!d) return false;
        if (typeof d === 'string') {
          return d.toLowerCase() === districtName.toLowerCase();
        }
        return d.name && d.name.toLowerCase() === districtName.toLowerCase();
      }
    );

    if (foundDistrict) {
      const soilTypeStr = typeof foundDistrict === 'string' ? '' : foundDistrict.soilType;
      const baseColor = getSoilColor(soilTypeStr);
      const highlightedColor = lightenColor(baseColor, 20);
      
      path.style.fill = highlightedColor;
      path.style.stroke = '#ffffff';
      path.style.strokeWidth = '3px';
    }
  };

  // MouseOut Handler
  const handleMapMouseOut = (event) => {
    const path = event.target.closest('.district-path');
    if (!path) return;

    const districtName = (path.getAttribute('data-name') || path.id || '').replace(/_/g, ' ').trim();
    if (!districtName) return;

    const isSelected = selectedDistrict && selectedDistrict.name && selectedDistrict.name.toLowerCase() === districtName.toLowerCase();
    const defaultColor = path.getAttribute('data-default-fill') || '';

    if (isSelected) {
      path.style.fill = defaultColor;
      path.style.stroke = '#ffffff';
      path.style.strokeWidth = '3px';
    } else {
      path.style.fill = defaultColor;
      path.style.stroke = '';
      path.style.strokeWidth = '';
    }
  };

  return (
    <div className="map-page-container">
      {/* Sticky Top Header Navigation */}
      <header className="map-header">
        <div className="header-inner">
          <div className="badge">AGRICULTURAL DIRECTORY</div>
          <h1 className="title"><span className="text-gradient">Soil Wise</span> Gujarat Map</h1>
          <p className="subtitle">Interactive agricultural soil directory. Touch or click any district to explore data.</p>
        </div>
      </header>

      <div className="map-layout">
        {loading ? (
          <div className="loading-spinner">Loading Gujarat Map...</div>
        ) : (
          <div className="map-grid-container">
            {/* Map Area & Legend */}
            <div className="map-and-legend-wrapper">
              <div 
                ref={mapContainerRef} 
                className="map-svg-wrapper glass-card"
                onClick={handleMapClick}
                onMouseOver={handleMapMouseOver}
                onMouseOut={handleMapMouseOut}
                dangerouslySetInnerHTML={{ __html: svgContent }} 
              />
              
              {/* Soil Legend Side Box */}
              <div className="soil-legend glass-card">
                <h3 className="legend-title">Soil Color Index / જમીન પ્રકાર ઇન્ડેક્સ</h3>
                <div className="legend-items-container">
                  {legendItems.map((item, idx) => (
                    <div key={idx} className="legend-item">
                      <span className="legend-color-dot" style={{ backgroundColor: item.color }}></span>
                      <div className="legend-labels">
                        <span className="label-en">{item.labelEn}</span>
                        <span className="label-gu">{item.labelGu}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Detail Info Card */}
            <div ref={cardRef} className="card-column">
              <DistrictInfoCard selectedDistrict={selectedDistrict} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MapPage;

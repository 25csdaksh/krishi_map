import React, { useEffect, useState, useRef, useLayoutEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import DistrictInfoCard from '../components/DistrictInfoCard';
import MapTooltip from '../components/MapTooltip';
import Header from '../components/Header';
import SoilAdvisoryModal from '../components/SoilAdvisoryModal';
import IntegrationGuideModal from '../components/IntegrationGuideModal';
import { LEGEND_ITEMS, getSoilColor, getDistrictColorByName, lightenColor } from '../utils/districtData';
import { ZoomIn, ZoomOut, RotateCcw, Filter, Sparkles } from 'lucide-react';
import staticDistricts from '../../public/data/districts.json';
import './MapPage.css';

function MapPage() {
  const [svgContent, setSvgContent] = useState('');
  const [districts, setDistricts] = useState(staticDistricts || []);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [hoveredDistrict, setHoveredDistrict] = useState(null);
  const [tooltipPos, setTooltipPos] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isSoilAdvisoryOpen, setIsSoilAdvisoryOpen] = useState(false);
  const [isIntegrationGuideOpen, setIsIntegrationGuideOpen] = useState(false);

  // Filters & Controls state
  const [activeRegion, setActiveRegion] = useState('All');
  const [selectedSoilFilter, setSelectedSoilFilter] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  const mapContainerRef = useRef(null);
  const cardRef = useRef(null);

  // Load districts database (try API first, keep static fallback)
  useEffect(() => {
    const timestamp = Date.now();

    axiosInstance.get('/districts')
      .then((res) => {
        if (res.data && res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setDistricts(res.data.data);
        }
      })
      .catch(() => {
        // Static fallback already initialized in useState
      });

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

  // Synchronously color districts by soil type whenever SVG content or filters update
  useLayoutEffect(() => {
    if (!mapContainerRef.current || districts.length === 0) return;

    const paths = mapContainerRef.current.querySelectorAll('.district-path');
    paths.forEach((path) => {
      try {
        const districtName = (path.getAttribute('data-name') || path.id || '').replace(/_/g, ' ').trim();
        if (!districtName) return;

        const isSelected = selectedDistrict && selectedDistrict.name && selectedDistrict.name.toLowerCase() === districtName.toLowerCase();

        const foundDistrict = districts.find((d) => {
          if (!d) return false;
          const name = typeof d === 'string' ? d : d.name;
          return name && name.toLowerCase() === districtName.toLowerCase();
        });

        const soilTypeStr = (foundDistrict && typeof foundDistrict !== 'string') ? (foundDistrict.soilType || '') : '';
        const regionStr = (foundDistrict && typeof foundDistrict !== 'string') ? (foundDistrict.region || '') : '';
        const defaultColor = getDistrictColorByName(districtName, regionStr, soilTypeStr);
        path.setAttribute('data-default-fill', defaultColor);

        // Soil Filter matching
        let isSoilMatch = true;
        if (selectedSoilFilter) {
          isSoilMatch = soilTypeStr.toLowerCase().includes(selectedSoilFilter.key.toLowerCase());
        }

        // Region Filter matching
        let isRegionMatch = true;
        if (activeRegion !== 'All') {
          isRegionMatch = regionStr.toLowerCase().includes(activeRegion.toLowerCase());
        }

        const isDimmed = !isSoilMatch || !isRegionMatch;

        if (isSelected) {
          path.classList.add('active-district');
          path.classList.remove('dimmed-district');
          path.style.fill = defaultColor;
          path.style.stroke = '#ffffff';
          path.style.strokeWidth = '3px';
          path.style.opacity = '1';
        } else if (isDimmed) {
          path.classList.remove('active-district');
          path.classList.add('dimmed-district');
          path.style.fill = defaultColor;
          path.style.stroke = 'rgba(255,255,255,0.08)';
          path.style.strokeWidth = '1px';
          path.style.opacity = '0.22';
        } else {
          path.classList.remove('active-district', 'dimmed-district');
          path.style.fill = defaultColor;
          path.style.stroke = 'rgba(255,255,255,0.25)';
          path.style.strokeWidth = '1.5px';
          path.style.opacity = '1';
        }
      } catch (err) {
        console.error('Path styling error:', err);
      }
    });
  }, [selectedDistrict, svgContent, districts, activeRegion, selectedSoilFilter, loading]);

  // Click Handler
  const handleMapClick = (event) => {
    const path = event.target.closest('.district-path');
    if (!path) return;

    const districtName = (path.getAttribute('data-name') || path.id || '').replace(/_/g, ' ').trim();
    if (!districtName) return;

    const foundDistrict = districts.find((d) => {
      if (!d) return false;
      const name = typeof d === 'string' ? d : d.name;
      return name && name.toLowerCase() === districtName.toLowerCase();
    });

    if (foundDistrict) {
      if (typeof foundDistrict === 'string') {
        setSelectedDistrict({ name: foundDistrict });
      } else {
        setSelectedDistrict(foundDistrict);
      }

      setTimeout(() => {
        cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  // MouseMove & Over Handler for floating tooltip
  const handleMapMouseMove = (event) => {
    const path = event.target.closest('.district-path');
    if (!path) {
      setHoveredDistrict(null);
      return;
    }

    const districtName = (path.getAttribute('data-name') || path.id || '').replace(/_/g, ' ').trim();
    if (!districtName) return;

    const foundDistrict = districts.find((d) => {
      if (!d) return false;
      const name = typeof d === 'string' ? d : d.name;
      return name && name.toLowerCase() === districtName.toLowerCase();
    });

    if (foundDistrict) {
      setHoveredDistrict(typeof foundDistrict === 'string' ? { name: foundDistrict } : foundDistrict);
      setTooltipPos({ x: event.clientX, y: event.clientY });

      // Highlight path hover
      const soilTypeStr = typeof foundDistrict === 'string' ? '' : (foundDistrict?.soilType || '');
      const regionStr = typeof foundDistrict === 'string' ? '' : (foundDistrict?.region || '');
      const baseColor = getDistrictColorByName(districtName, regionStr, soilTypeStr);
      const highlightedColor = lightenColor(baseColor, 25);

      path.style.fill = highlightedColor;
      path.style.stroke = '#ffffff';
      path.style.strokeWidth = '3px';
    }
  };

  // MouseOut Handler
  const handleMapMouseOut = (event) => {
    setHoveredDistrict(null);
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
      path.style.stroke = 'rgba(255,255,255,0.25)';
      path.style.strokeWidth = '1.5px';
    }
  };

  // Zoom handlers
  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.8));
  const handleResetZoom = () => {
    setZoomLevel(1);
    setActiveRegion('All');
    setSelectedSoilFilter(null);
  };

  // Toggle Soil Filter
  const handleSoilLegendClick = (item) => {
    if (selectedSoilFilter && selectedSoilFilter.key === item.key) {
      setSelectedSoilFilter(null);
    } else {
      setSelectedSoilFilter(item);
    }
  };

  return (
    <div className="map-page-container">
      {/* Executive Header */}
      <Header 
        districts={districts}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={(d) => {
          setSelectedDistrict(d);
          setTimeout(() => {
            cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        activeRegion={activeRegion}
        onSelectRegion={(r) => setActiveRegion(r)}
        onOpenSoilAdvisory={() => setIsSoilAdvisoryOpen(true)}
        onOpenIntegrationGuide={() => setIsIntegrationGuideOpen(true)}
      />

      {/* Floating Hover Tooltip */}
      <MapTooltip data={hoveredDistrict} position={tooltipPos} />

      <div className="map-layout">
        {loading ? (
          <div className="loading-spinner glass-card">
            <div className="spinner-dot"></div>
            <span>Loading Gujarat Soil Map...</span>
          </div>
        ) : (
          <div className="map-grid-container">
            {/* Map Area & Controls & Soil Legend */}
            <div className="map-and-legend-wrapper">
              
              {/* SVG Map Card */}
              <div className="map-svg-card glass-card">
                {/* Floating Map Toolbar */}
                <div className="map-toolbar">
                  <button className="tool-btn" onClick={handleZoomIn} title="Zoom In">
                    <ZoomIn size={18} />
                  </button>
                  <button className="tool-btn" onClick={handleZoomOut} title="Zoom Out">
                    <ZoomOut size={18} />
                  </button>
                  <button className="tool-btn" onClick={handleResetZoom} title="Reset Map & Filters">
                    <RotateCcw size={16} />
                  </button>
                  {zoomLevel !== 1 && (
                    <span className="zoom-badge">{Math.round(zoomLevel * 100)}%</span>
                  )}
                </div>

                {/* Map Interactive Hint */}
                <div className="map-hint-banner">
                  <Sparkles size={14} className="sparkle-icon" />
                  <span>Hover to preview soil &bull; Click any district for full analysis</span>
                </div>

                {/* SVG Container with smooth zoom transform */}
                <div 
                  ref={mapContainerRef} 
                  className="map-svg-wrapper"
                  style={{ transform: `scale(${zoomLevel})` }}
                  onClick={handleMapClick}
                  onMouseMove={handleMapMouseMove}
                  onMouseOut={handleMapMouseOut}
                  dangerouslySetInnerHTML={{ __html: svgContent }} 
                />
              </div>
              
              {/* Soil Legend Side Box */}
              <div className="soil-legend glass-card">
                <div className="legend-head">
                  <Filter size={15} className="legend-icon" />
                  <h3 className="legend-title">Soil Type Index</h3>
                </div>
                <p className="legend-subtitle">Click a category to highlight on map:</p>

                <div className="legend-items-container">
                  {LEGEND_ITEMS.map((item, idx) => {
                    const isSelected = selectedSoilFilter && selectedSoilFilter.key === item.key;
                    return (
                      <div 
                        key={idx} 
                        className={`legend-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleSoilLegendClick(item)}
                      >
                        <span className="legend-color-dot" style={{ backgroundColor: item.color }}></span>
                        <div className="legend-labels">
                          <span className="label-en">{item.labelEn}</span>
                          <span className="label-gu">({item.labelGu})</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {selectedSoilFilter && (
                  <button className="reset-filter-btn" onClick={() => setSelectedSoilFilter(null)}>
                    Clear Soil Filter
                  </button>
                )}
              </div>
            </div>
            
            {/* Detail Executive Info Card */}
            <div ref={cardRef} className="card-column">
              <DistrictInfoCard selectedDistrict={selectedDistrict} />
            </div>
          </div>
        )}
      </div>

      {/* Interactive Modals */}
      <SoilAdvisoryModal 
        isOpen={isSoilAdvisoryOpen} 
        onClose={() => setIsSoilAdvisoryOpen(false)}
        selectedDistrict={selectedDistrict}
      />

      <IntegrationGuideModal 
        isOpen={isIntegrationGuideOpen} 
        onClose={() => setIsIntegrationGuideOpen(false)}
      />
    </div>
  );
}

export default MapPage;

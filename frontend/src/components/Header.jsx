import React, { useState, useRef, useEffect } from 'react';
import { GUJARATI_NAMES, REGIONS } from '../utils/districtData';
import { Search, MapPin, Layers, Sprout, Globe, X, Filter, Cpu, Code } from 'lucide-react';
import './Header.css';

function Header({ 
  districts, 
  selectedDistrict, 
  onSelectDistrict, 
  activeRegion, 
  onSelectRegion,
  onOpenSoilAdvisory,
  onOpenIntegrationGuide
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchContainerRef = useRef(null);

  // Filter district search results
  const searchResults = districts.filter((d) => {
    if (!searchTerm.trim()) return false;
    const nameEn = typeof d === 'string' ? d : d.name || '';
    const nameGu = GUJARATI_NAMES[nameEn] || '';
    const term = searchTerm.toLowerCase();
    return nameEn.toLowerCase().includes(term) || nameGu.includes(term);
  });

  // Handle clicking outside to close autocomplete
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (district) => {
    onSelectDistrict(district);
    setSearchTerm('');
    setIsDropdownOpen(false);
  };

  return (
    <header className="map-header">
      <div className="header-top-row">
        {/* Brand & Logo */}
        <div className="brand-wrapper">
          <div className="brand-logo-icon">
            <Sprout size={24} className="sprout-icon" />
          </div>
          <div className="brand-titles">
            <div className="brand-badges">
              <span className="badge-pill pulse">AGRICULTURAL GIS DIRECTORY</span>
              <span className="badge-pill gu-badge">ગુજરાત જમીન અને કૃષિ માર્ગદર્શિકા</span>
            </div>
            <h1 className="main-title">
              <span className="text-gradient">Smart Krishi</span> Gujarat Map
            </h1>
          </div>
        </div>

        {/* Live Search Box & Pipeline Action Buttons */}
        <div className="header-actions-wrapper">
          <div className="search-container" ref={searchContainerRef}>
            <div className={`search-input-wrapper ${isDropdownOpen && searchResults.length > 0 ? 'active' : ''}`}>
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Search district (e.g. Surat, Rajkot, સુરત)..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
              />
              {searchTerm && (
                <button 
                  className="clear-search" 
                  onClick={() => { setSearchTerm(''); setIsDropdownOpen(false); }}
                  title="Clear"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Autocomplete Dropdown */}
            {isDropdownOpen && searchResults.length > 0 && (
              <div className="search-dropdown glass-card">
                {searchResults.map((d, index) => {
                  const nameEn = typeof d === 'string' ? d : d.name;
                  const nameGu = GUJARATI_NAMES[nameEn] || '';
                  const region = typeof d === 'string' ? '' : d.region;
                  const soil = typeof d === 'string' ? '' : d.soilType;

                  return (
                    <div
                      key={index}
                      className="search-result-item"
                      onClick={() => handleSelect(d)}
                    >
                      <div className="result-main">
                        <MapPin size={15} className="pin-icon" />
                        <span className="res-en">{nameEn}</span>
                        {nameGu && <span className="res-gu">({nameGu})</span>}
                      </div>
                      {region && <span className="res-region">{region} &bull; {soil}</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Buttons for Pipeline & Integration */}
          <div className="header-action-btns">
            <button 
              className="action-btn pipeline-btn" 
              onClick={onOpenSoilAdvisory}
              title="Run Automated Soil Advisory Processing Pipeline"
            >
              <Cpu size={16} />
              <span>Soil Advisory Pipeline</span>
            </button>
            <button 
              className="action-btn integration-btn" 
              onClick={onOpenIntegrationGuide}
              title="Get website integration & embedding code"
            >
              <Code size={16} />
              <span>Website Integration</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Bar & Region Filter Bar */}
      <div className="header-bottom-bar">
        {/* Quick Stats */}
        <div className="stats-pills">
          <div className="stat-pill">
            <MapPin size={14} className="stat-icon" />
            <span className="stat-num">33</span>
            <span className="stat-lbl">Districts (જીલ્લાઓ)</span>
          </div>
          <div className="stat-pill">
            <Layers size={14} className="stat-icon" />
            <span className="stat-num">5</span>
            <span className="stat-lbl">Soil Types (જમીન પ્રકાર)</span>
          </div>
          <div className="stat-pill">
            <Globe size={14} className="stat-icon" />
            <span className="stat-num">100%</span>
            <span className="stat-lbl">Interactive GIS Data</span>
          </div>
        </div>

        {/* Region Filter Chips */}
        <div className="region-filter-wrapper">
          <span className="filter-label">
            <Filter size={13} /> Filter Region:
          </span>
          <div className="region-chips">
            {REGIONS.map((region) => (
              <button
                key={region}
                className={`chip ${activeRegion === region ? 'active' : ''}`}
                onClick={() => onSelectRegion(region)}
              >
                {region}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;

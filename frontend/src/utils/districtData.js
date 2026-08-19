// Gujarati district name dictionary
export const GUJARATI_NAMES = {
  "Ahmedabad": "અમદાવાદ",
  "Amreli": "અમરેલી",
  "Anand": "આણંદ",
  "Aravalli": "અરવલ્લી",
  "Banaskantha": "બનાસકાંઠા",
  "Bharuch": "ભરૂચ",
  "Bhavnagar": "ભાવનગર",
  "Botad": "બોટાદ",
  "Chhota Udaipur": "છોટા ઉદેપુર",
  "Dahod": "દાહોદ",
  "Dang": "ડાંગ",
  "Devbhumi Dwarka": "દેવભૂમિ દ્વારકા",
  "Gandhinagar": "ગાંધીનગર",
  "Gir Somnath": "ગીર સોમનાથ",
  "Jamnagar": "જામનગર",
  "Junagadh": "જૂનાગઢ",
  "Kheda": "ખેડા",
  "Kutch": "કચ્છ",
  "Mahisagar": "મહીસાગર",
  "Mehsana": "મહેસાણા",
  "Morbi": "મોરબી",
  "Narmada": "નર્મદા",
  "Navsari": "નવસારી",
  "Panchmahal": "પંચમહાલ",
  "Patan": "પાટણ",
  "Porbandar": "પોરબંદર",
  "Rajkot": "રાજકોટ",
  "Sabarkantha": "સાબરકાંઠા",
  "Surat": "સુરત",
  "Surendranagar": "સુરેન્દ્રનગર",
  "Tapi": "તાપી",
  "Vadodara": "વડોદરા",
  "Valsad": "વલસાડ"
};

// Region list
export const REGIONS = [
  "All",
  "Saurashtra",
  "Central Gujarat",
  "North Gujarat",
  "South Gujarat",
  "Kutch"
];

// Map Legend Categories list matching precise regional theme
export const LEGEND_ITEMS = [
  { color: '#e9c46a', labelEn: 'Kachchh Region (Sandy Gold)', labelGu: 'કચ્છ ઝોન (રેતાળ સ્વર્ણ)', key: 'kutch' },
  { color: '#10b981', labelEn: 'Saurashtra Center (Emerald Green)', labelGu: 'સૌરાષ્ટ્ર કેન્દ્ર (મધ્ય હરિત)', key: 'saurashtra-center' },
  { color: '#4a2c1d', labelEn: 'Saurashtra (Deep Black Soil)', labelGu: 'સૌરાષ્ટ્ર વિસ્તાર (કાળી જમીન)', key: 'saurashtra' },
  { color: '#d4a373', labelEn: 'North Gujarat (Golden Wheat)', labelGu: 'ઉત્તર ગુજરાત (સોનેરી જમીન)', key: 'north' },
  { color: '#e76f51', labelEn: 'Central Gujarat (Terracotta Red)', labelGu: 'મધ્ય ગુજરાત (લાલ ટેરાકોટા)', key: 'central' },
  { color: '#15803d', labelEn: 'South Gujarat (Forest Green)', labelGu: 'દક્ષિણ ગુજરાત (જંગલ હરિત)', key: 'south' }
];

// Helper to determine accurate regional & soil color for exact map rendering
export const getDistrictColorByName = (districtName, region, soilType) => {
  if (!districtName) return '#d4a373';
  const name = districtName.toLowerCase().replace(/_/g, ' ').trim();
  const reg = (region || '').toLowerCase();

  // Kutch / Kachchh Region
  if (name.includes('kutch') || reg.includes('kutch') || reg.includes('kachchh')) {
    return '#e9c46a'; // Sandy Desert Gold
  }

  // Saurashtra Center Highlight (Rajkot)
  if (name === 'rajkot') {
    return '#10b981'; // Vibrant Emerald Green Highlight
  }

  // Saurashtra Region
  if (reg.includes('saurashtra') || [
    'amreli', 'bhavnagar', 'botad', 'devbhumi dwarka', 'gir somnath',
    'jamnagar', 'junagadh', 'morbi', 'porbandar', 'surendranagar'
  ].includes(name)) {
    return '#4a2c1d'; // Deep Dark Earthy Basalt Brown
  }

  // North Gujarat Region
  if (reg.includes('north') || [
    'banaskantha', 'patan', 'mehsana', 'sabarkantha', 'aravalli'
  ].includes(name)) {
    return '#d4a373'; // Golden Wheat Amber
  }

  // Central Gujarat Region
  if (reg.includes('central') || [
    'ahmedabad', 'gandhinagar', 'kheda', 'anand', 'vadodara',
    'panchmahal', 'dahod', 'mahisagar', 'chhota udaipur'
  ].includes(name)) {
    return '#e76f51'; // Terracotta Orange Red
  }

  // South Gujarat Region
  if (reg.includes('south') || [
    'surat', 'navsari', 'valsad', 'bharuch', 'narmada', 'tapi', 'dang'
  ].includes(name)) {
    return '#15803d'; // Rich Forest Green
  }

  return getSoilColor(soilType);
};

// Fallback Helper by Soil Type
export const getSoilColor = (soilType) => {
  if (!soilType) return '#d4a373';
  const type = soilType.toLowerCase();
  
  if (type.includes('forest') || type.includes('lateritic')) return '#15803d';
  if (type.includes('red') || type.includes('gravelly')) return '#e76f51';
  if (type.includes('sandy') || type.includes('desert')) return '#e9c46a';
  if (type.includes('black') || type.includes('regur')) return '#4a2c1d';
  if (type.includes('alluvial') || type.includes('goradu')) return '#d4a373';
  return '#d4a373';
};

// Helper to lighten hex color for hover effect
export const lightenColor = (hex, percent) => {
  try {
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
  } catch {
    return hex;
  }
};

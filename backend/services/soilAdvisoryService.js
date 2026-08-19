import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, '../data/soilData.json');

let cachedSoilData = null;

async function loadSoilData() {
  if (!cachedSoilData) {
    const rawData = await fs.readFile(DATA_PATH, 'utf-8');
    cachedSoilData = JSON.parse(rawData);
  }
  return cachedSoilData;
}

/**
 * Get unique agricultural regions in Gujarat
 */
export async function getRegions() {
  const data = await loadSoilData();
  const regions = [...new Set(data.map(item => item.region))];
  return regions;
}

/**
 * Get districts in a specific region
 */
export async function getDistricts(regionName) {
  const data = await loadSoilData();
  const districts = data
    .filter(item => item.region.toLowerCase() === regionName.toLowerCase())
    .map(item => item.district);
  return [...new Set(districts)];
}

/**
 * Get talukas in a specific district
 */
export async function getTalukas(districtName) {
  const data = await loadSoilData();
  const talukas = data
    .filter(item => item.district.toLowerCase() === districtName.toLowerCase())
    .map(item => item.taluka);
  return [...new Set(talukas)];
}

/**
 * Main Soil Advisory Pipeline Algorithm
 */
export async function generateSoilAdvisory({ region, district, taluka, crop, season }) {
  const data = await loadSoilData();

  // Find exact or closest location match
  let locationData = data.find(item =>
    item.district.toLowerCase() === district.toLowerCase() &&
    item.taluka.toLowerCase() === taluka.toLowerCase()
  );

  if (!locationData) {
    locationData = data.find(item => item.district.toLowerCase() === district.toLowerCase());
  }

  if (!locationData) {
    locationData = data.find(item => item.region.toLowerCase() === region.toLowerCase());
  }

  if (!locationData) {
    locationData = data[0]; // Baseline fallback
  }

  const selectedCrop = crop || 'General Crop';
  const selectedSeason = season || 'Kharif';

  // Dynamic Season & Crop specific advice rules
  const seasonAdviceMap = {
    Kharif: [
      "Ensure proper field drainage to prevent waterlogging during heavy monsoon rains.",
      "Apply Basal fertilizer doses before the arrival of regular monsoon showers."
    ],
    Rabi: [
      "Pre-sowing irrigation recommended to ensure uniform seed germination in winter.",
      "Protect young saplings from cold desert winds or frost spikes during December-January."
    ],
    Zaid: [
      "Adopt Drip / Sprinkler micro-irrigation to combat high summer evaporation rates.",
      "Apply organic straw mulch around crop roots to maintain soil moisture."
    ]
  };

  const cropManagementAdvice = [
    `Recommended crop cycle for ${selectedCrop} in ${selectedSeason} season.`,
    `Optimal sowing window: ${selectedSeason === 'Kharif' ? 'June-July' : selectedSeason === 'Rabi' ? 'October-November' : 'February-March'}.`,
    `Maintain seed spacing according to agricultural university standard guidelines.`
  ];

  const fertilizerList = [
    ...(locationData.fertilizerAdvice || []),
    `Balanced N-P-K recommendation based on soil nutrient profile: Nitrogen (${locationData.nitrogen}), Phosphorus (${locationData.phosphorus}), Potassium (${locationData.potassium}).`
  ];

  const irrigationList = [
    ...(locationData.irrigationAdvice || []),
    ...(seasonAdviceMap[selectedSeason] || [])
  ];

  const pestRiskList = [
    ...(locationData.pestRiskAdvice || []),
    `Regular field scouting recommended during ${selectedSeason} season for vector pests.`
  ];

  const generalList = [
    ...(locationData.generalAdvice || []),
    `Soil Type: ${locationData.soilType} with pH range of ${locationData.phRange}.`
  ];

  return {
    location: {
      region: locationData.region,
      district: locationData.district,
      taluka: locationData.taluka
    },
    soil: {
      soilType: locationData.soilType,
      phRange: locationData.phRange,
      nitrogen: locationData.nitrogen,
      phosphorus: locationData.phosphorus,
      potassium: locationData.potassium
    },
    crop: {
      selectedCrop,
      season: selectedSeason,
      regionRecommendedCrops: locationData.recommendedCrops
    },
    advisory: {
      fertilizer: fertilizerList,
      irrigation: irrigationList,
      cropManagement: cropManagementAdvice,
      pestRisk: pestRiskList,
      generalRecommendations: generalList
    }
  };
}

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.join(__dirname, '../data/districts.json');

/**
 * Stage 1: Data Validation & Normalization
 */
function validateAndNormalizeInput(inputData) {
  const { districtName, nitrogen, phosphorus, potassium, ph, organicCarbon, moisture, targetCrop } = inputData;

  const normalized = {
    districtName: districtName ? districtName.trim() : 'General',
    nitrogen: Number(nitrogen) || 120, // kg/ha
    phosphorus: Number(phosphorus) || 40, // kg/ha
    potassium: Number(potassium) || 150, // kg/ha
    ph: Number(ph) || 7.0,
    organicCarbon: Number(organicCarbon) || 0.5, // %
    moisture: Number(moisture) || 40, // %
    targetCrop: targetCrop ? targetCrop.trim() : 'General Crop'
  };

  return normalized;
}

/**
 * Stage 2: Nutrient Deficiency & Soil Health Scoring
 */
function analyzeNutrients(soilData) {
  // Optimal standard benchmarks (kg/ha)
  const OPTIMAL = { N: 180, P: 60, K: 200, OC: 0.75 };
  
  const nStatus = soilData.nitrogen < OPTIMAL.N * 0.7 ? 'Low' : soilData.nitrogen > OPTIMAL.N * 1.2 ? 'High' : 'Optimal';
  const pStatus = soilData.phosphorus < OPTIMAL.P * 0.7 ? 'Low' : soilData.phosphorus > OPTIMAL.P * 1.2 ? 'High' : 'Optimal';
  const kStatus = soilData.potassium < OPTIMAL.K * 0.7 ? 'Low' : soilData.potassium > OPTIMAL.K * 1.2 ? 'High' : 'Optimal';

  let phStatus = 'Balanced (Neutral)';
  if (soilData.ph < 6.5) phStatus = 'Acidic';
  else if (soilData.ph > 7.8) phStatus = 'Alkaline / Saline';

  // Calculate Soil Health Score out of 100
  let score = 100;
  if (nStatus === 'Low') score -= 15;
  if (pStatus === 'Low') score -= 15;
  if (kStatus === 'Low') score -= 10;
  if (phStatus !== 'Balanced (Neutral)') score -= 15;
  if (soilData.organicCarbon < OPTIMAL.OC) score -= 15;
  if (soilData.moisture < 25) score -= 10;

  return {
    nStatus,
    pStatus,
    kStatus,
    phStatus,
    soilHealthScore: Math.max(20, Math.min(100, score))
  };
}

/**
 * Stage 3: Fertilizer & Micro-Nutrient Recommendation Engine
 */
function generateFertilizerRecommendations(soilData, nutrientAnalysis) {
  const recommendations = [];
  const fertilizerDosage = [];

  // Nitrogen deficit
  if (nutrientAnalysis.nStatus === 'Low') {
    const ureaDose = Math.round((180 - soilData.nitrogen) * 2.17);
    fertilizerDosage.push({ name: 'Urea (46% N)', dose: `${ureaDose} kg/hectare` });
    recommendations.push('Apply Nitrogen rich fertilizers split into 2-3 doses (Basal & Top Dressing).');
  } else {
    fertilizerDosage.push({ name: 'Urea (46% N)', dose: '80 kg/hectare (Maintenance Dose)' });
  }

  // Phosphorus deficit
  if (nutrientAnalysis.pStatus === 'Low') {
    const dapDose = Math.round((60 - soilData.phosphorus) * 2.17);
    fertilizerDosage.push({ name: 'DAP (18-46-0)', dose: `${dapDose} kg/hectare` });
    recommendations.push('Incorporate Single Super Phosphate (SSP) or DAP during soil preparation.');
  }

  // Potassium deficit
  if (nutrientAnalysis.kStatus === 'Low') {
    const mopDose = Math.round((200 - soilData.potassium) * 1.66);
    fertilizerDosage.push({ name: 'MOP (Muriate of Potash 60% K)', dose: `${mopDose} kg/hectare` });
    recommendations.push('Add Potash to strengthen root health and drought resistance.');
  }

  // Organic Carbon & pH Amendments
  if (soilData.organicCarbon < 0.5) {
    fertilizerDosage.push({ name: 'Organic Compost / FYM', dose: '5-10 Tonnes/hectare' });
    recommendations.push('Soil organic carbon is critical. Mix Farm Yard Manure (FYM) or Vermicompost.');
  }

  if (nutrientAnalysis.phStatus === 'Acidic') {
    fertilizerDosage.push({ name: 'Agricultural Lime (CaCO3)', dose: '500 kg/hectare' });
    recommendations.push('Soil is acidic. Apply lime 2 weeks before sowing to neutralize pH.');
  } else if (nutrientAnalysis.phStatus === 'Alkaline / Saline') {
    fertilizerDosage.push({ name: 'Gypsum / Elemental Sulfur', dose: '1000 kg/hectare' });
    recommendations.push('Soil is alkaline/saline. Treat with Gypsum and enhance drainage.');
  }

  return { fertilizerDosage, recommendations };
}

/**
 * Stage 4: Crop & Irrigation Suitability Matrix
 */
async function analyzeCropSuitability(districtName, soilData) {
  let districtInfo = null;
  try {
    const rawData = await fs.readFile(DATA_PATH, 'utf-8');
    const districts = JSON.parse(rawData);
    districtInfo = districts.find(d => d.name.toLowerCase() === districtName.toLowerCase());
  } catch (err) {
    console.error('Error reading district data in pipeline:', err.message);
  }

  const suitableCrops = districtInfo ? districtInfo.mainCrops.split(', ') : ['Wheat', 'Paddy', 'Cotton', 'Groundnut'];
  const recommendedIrrigation = districtInfo ? districtInfo.irrigation : 'Drip & Sprinkler Irrigation';

  return {
    districtMatch: districtInfo ? districtInfo.name : 'Gujarat Baseline',
    suitableCrops,
    recommendedIrrigation,
    climateContext: districtInfo ? { rainfall: districtInfo.rainfall, temp: districtInfo.temperature } : null
  };
}

/**
 * Main Soil Advisory Automated Pipeline Processor
 */
export async function processSoilAdvisoryPipeline(inputData) {
  const timestamp = new Date().toISOString();
  
  // Pipeline Execution Steps
  const normalized = validateAndNormalizeInput(inputData);
  const nutrientAnalysis = analyzeNutrients(normalized);
  const fertilizerAdvice = generateFertilizerRecommendations(normalized, nutrientAnalysis);
  const cropSuitability = await analyzeCropSuitability(normalized.districtName, normalized);

  return {
    pipelineExecutionId: `SK-PIPE-${Date.now()}`,
    timestamp,
    inputParameters: normalized,
    soilHealthScore: nutrientAnalysis.soilHealthScore,
    nutrientAnalysis: {
      nitrogenStatus: nutrientAnalysis.nStatus,
      phosphorusStatus: nutrientAnalysis.pStatus,
      potassiumStatus: nutrientAnalysis.kStatus,
      phClassification: nutrientAnalysis.phStatus
    },
    recommendations: {
      fertilizerDosage: fertilizerAdvice.fertilizerDosage,
      actionableSteps: fertilizerAdvice.recommendations
    },
    cropAdvisory: {
      districtContext: cropSuitability.districtMatch,
      recommendedCrops: cropSuitability.suitableCrops,
      irrigationMethod: cropSuitability.recommendedIrrigation,
      climate: cropSuitability.climateContext
    }
  };
}

/**
 * Batch Soil Advisory Processing Pipeline
 */
export async function processBatchSoilAdvisoryPipeline(samplesList) {
  if (!Array.isArray(samplesList)) {
    throw new Error('Input must be an array of soil samples');
  }

  const results = [];
  for (const sample of samplesList) {
    const result = await processSoilAdvisoryPipeline(sample);
    results.push(result);
  }

  return {
    totalProcessed: results.length,
    processedAt: new Date().toISOString(),
    batchResults: results
  };
}

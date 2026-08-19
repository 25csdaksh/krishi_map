import { processSoilAdvisoryPipeline, processBatchSoilAdvisoryPipeline } from './utils/soilAdvisoryPipeline.js';

async function runTests() {
  console.log('--- Testing Single Soil Advisory Pipeline ---');
  const sampleInput = {
    districtName: 'Surat',
    nitrogen: 100,
    phosphorus: 35,
    potassium: 140,
    ph: 7.6,
    organicCarbon: 0.45,
    moisture: 30,
    targetCrop: 'Sugarcane'
  };

  const result = await processSoilAdvisoryPipeline(sampleInput);
  console.log('Pipeline Execution ID:', result.pipelineExecutionId);
  console.log('Soil Health Score:', result.soilHealthScore);
  console.log('Nutrient Analysis:', result.nutrientAnalysis);
  console.log('Fertilizer Dosage:', result.recommendations.fertilizerDosage);
  console.log('Actionable Steps:', result.recommendations.actionableSteps);
  console.log('Crop Advisory:', result.cropAdvisory);

  console.log('\n--- Testing Batch Pipeline ---');
  const batchInput = [
    { districtName: 'Rajkot', nitrogen: 150, phosphorus: 50, potassium: 180, ph: 7.2 },
    { districtName: 'Amreli', nitrogen: 80, phosphorus: 25, potassium: 110, ph: 8.1 }
  ];
  const batchResult = await processBatchSoilAdvisoryPipeline(batchInput);
  console.log('Batch Total Processed:', batchResult.totalProcessed);
  console.log('Batch Sample 1 Score:', batchResult.batchResults[0].soilHealthScore);
  console.log('Batch Sample 2 Score:', batchResult.batchResults[1].soilHealthScore);

  console.log('\n✅ ALL PIPELINE TESTS PASSED SUCCESSFULY!');
}

runTests().catch(err => {
  console.error('❌ Pipeline Test Failed:', err);
  process.exit(1);
});

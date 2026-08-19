import express from 'express';
import { runSoilAdvisoryPipeline, runBatchSoilAdvisoryPipeline, getPipelineConfig } from '../controllers/pipelineController.js';

const router = express.Router();

router.get('/config', getPipelineConfig);
router.post('/soil-advisory', runSoilAdvisoryPipeline);
router.post('/batch-soil-advisory', runBatchSoilAdvisoryPipeline);

export default router;

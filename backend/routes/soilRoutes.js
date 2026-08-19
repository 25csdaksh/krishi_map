import express from 'express';
import {
  getRegionsHandler,
  getDistrictsHandler,
  getTalukasHandler,
  getSoilAdvisoryHandler
} from '../controllers/soilController.js';

const router = express.Router();

// GET Endpoints
router.get('/regions', getRegionsHandler);
router.get('/districts/:region', getDistrictsHandler);
router.get('/talukas/:district', getTalukasHandler);

// POST Endpoint
router.post('/advisory', getSoilAdvisoryHandler);

export default router;

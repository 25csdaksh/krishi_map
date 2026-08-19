import {
  getRegions,
  getDistricts,
  getTalukas,
  generateSoilAdvisory
} from '../services/soilAdvisoryService.js';

/**
 * Controller to fetch all agricultural regions
 */
export const getRegionsHandler = async (req, res, next) => {
  try {
    const regions = await getRegions();
    res.status(200).json({
      success: true,
      data: regions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch districts by region
 */
export const getDistrictsHandler = async (req, res, next) => {
  try {
    const { region } = req.params;
    if (!region) {
      return res.status(400).json({
        success: false,
        message: 'Region parameter is required.'
      });
    }

    const districts = await getDistricts(region);
    if (districts.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No districts found for region: '${region}'`
      });
    }

    res.status(200).json({
      success: true,
      region,
      data: districts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch talukas by district
 */
export const getTalukasHandler = async (req, res, next) => {
  try {
    const { district } = req.params;
    if (!district) {
      return res.status(400).json({
        success: false,
        message: 'District parameter is required.'
      });
    }

    const talukas = await getTalukas(district);
    if (talukas.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No talukas found for district: '${district}'`
      });
    }

    res.status(200).json({
      success: true,
      district,
      data: talukas
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for Soil Advisory POST Pipeline Endpoint
 */
export const getSoilAdvisoryHandler = async (req, res, next) => {
  try {
    const { region, district, taluka, crop, season } = req.body;

    if (!region || !district || !taluka) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: region, district, and taluka are required fields.'
      });
    }

    const advisoryResult = await generateSoilAdvisory({
      region,
      district,
      taluka,
      crop,
      season
    });

    res.status(200).json({
      success: true,
      location: advisoryResult.location,
      soil: advisoryResult.soil,
      crop: advisoryResult.crop,
      advisory: advisoryResult.advisory
    });
  } catch (error) {
    next(error);
  }
};

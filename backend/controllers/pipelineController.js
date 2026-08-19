import { processSoilAdvisoryPipeline, processBatchSoilAdvisoryPipeline } from '../utils/soilAdvisoryPipeline.js';

/**
 * Controller for Single Soil Sample Advisory Pipeline
 */
export const runSoilAdvisoryPipeline = async (req, res, next) => {
  try {
    const inputData = req.body;
    const advisoryResult = await processSoilAdvisoryPipeline(inputData);
    
    res.json({
      success: true,
      message: 'Soil Advisory Automated Pipeline processed successfully',
      data: advisoryResult
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for Batch Soil Samples Advisory Pipeline
 */
export const runBatchSoilAdvisoryPipeline = async (req, res, next) => {
  try {
    const { samples } = req.body;
    if (!samples || !Array.isArray(samples)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request: "samples" array is required.'
      });
    }

    const batchResults = await processBatchSoilAdvisoryPipeline(samples);

    res.json({
      success: true,
      message: `Successfully processed batch of ${batchResults.totalProcessed} soil samples`,
      data: batchResults
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for Pipeline Configuration & Integration Details
 */
export const getPipelineConfig = async (req, res, next) => {
  try {
    const host = req.get('host');
    const protocol = req.protocol;
    const baseUrl = `${protocol}://${host}`;

    res.json({
      success: true,
      pipelineInfo: {
        name: 'Smart Krishi Automated Soil Advisory Pipeline',
        version: '1.0.0',
        status: 'Active'
      },
      endpoints: {
        singleAdvisory: {
          url: `${baseUrl}/api/pipeline/soil-advisory`,
          method: 'POST',
          description: 'Runs automated 5-stage soil advisory algorithm for a single soil sample'
        },
        batchAdvisory: {
          url: `${baseUrl}/api/pipeline/batch-soil-advisory`,
          method: 'POST',
          description: 'Processes bulk soil test datasets in parallel'
        }
      },
      integrationSnippet: {
        iframeEmbed: `<iframe src="${baseUrl}/embed.html" width="100%" height="600px" frameborder="0"></iframe>`,
        scriptEmbed: `<script src="${baseUrl}/embed.js"></script><div id="smart-krishi-widget"></div>`
      }
    });
  } catch (error) {
    next(error);
  }
};

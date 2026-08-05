import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.join(__dirname, '../data/districts.json');

export const getDistricts = async (req, res, next) => {
  try {
    const data = await fs.readFile(DATA_PATH, 'utf-8');
    const districts = JSON.parse(data);
    res.json({
      success: true,
      data: districts
    });
  } catch (error) {
    next(error);
  }
};

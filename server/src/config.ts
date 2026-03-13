import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const config = {
  port: parseInt(process.env.SERVER_PORT || '3002', 10),
  env: process.env.NODE_ENV || 'development',
  dbPath: path.join(__dirname, '..', 'data', 'fantasy.db'),
  espnS2: process.env.ESPN_S2,
  espnSwid: process.env.ESPN_SWID,
  yahooClientId: process.env.YAHOO_CLIENT_ID,
  yahooClientSecret: process.env.YAHOO_CLIENT_SECRET,
};

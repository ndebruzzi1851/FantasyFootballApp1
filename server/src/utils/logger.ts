import pino from 'pino';
import { config } from '../config.js';

const logger = pino({
  level: config.env === 'production' ? 'info' : 'debug',
  transport: config.env !== 'production' ? { target: 'pino-pretty' } : undefined,
});

export default logger;

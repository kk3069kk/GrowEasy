import { createApp } from './app.js';
import { config, isAiConfigured } from './config/index.js';
import { logger } from './utils/logger.js';

const app = createApp();

app.listen(config.port, () => {
  logger.info('GrowEasy CSV importer API started', {
    port: config.port,
    aiConfigured: isAiConfigured(),
    model: config.gemini.model,
  });
  if (!isAiConfigured()) {
    logger.warn('GEMINI_API_KEY is not set — falling back to heuristic mapping.');
  }
});

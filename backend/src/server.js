import { getEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { createApp } from './app.js';
import { getLibrarySettings } from './services/settingsService.js';
import { startMaintenanceScheduler, stopMaintenanceScheduler } from './jobs/maintenanceScheduler.js';

async function bootstrap() {
  const env = getEnv();
  await connectDatabase(env.MONGODB_URI);
  await getLibrarySettings();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`LibConnect API listening on http://localhost:${env.PORT}`);
  });

  if (env.SCHEDULER_ENABLED) {
    startMaintenanceScheduler();
  } else {
    console.log('Maintenance scheduler disabled (SCHEDULER_ENABLED=false).');
  }

  const shutdown = async (signal) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    stopMaintenanceScheduler();
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('Failed to start LibConnect API:', err);
  process.exit(1);
});

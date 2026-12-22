import { runMaintenanceTick } from '../services/scheduledJobsService.js';

let intervalId = null;
let tickRunning = false;

// Never let two ticks overlap inside one process (a slow tick would otherwise stack up).
async function safeTick(label) {
  if (tickRunning) return;
  tickRunning = true;
  try {
    await runMaintenanceTick();
  } catch (err) {
    console.error(`${label} maintenance tick error:`, err.message);
  } finally {
    tickRunning = false;
  }
}

export function startMaintenanceScheduler(intervalMs = 15 * 60 * 1000) {
  if (intervalId) return;
  // Run once shortly after startup, then periodically
  setTimeout(() => safeTick('Initial'), 3000).unref();

  intervalId = setInterval(() => safeTick('Scheduled'), intervalMs);
  intervalId.unref();
}

export function stopMaintenanceScheduler() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

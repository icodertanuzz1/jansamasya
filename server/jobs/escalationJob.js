import env from '../config/env.js';
import { runEscalationSweep } from '../services/escalationService.js';

let intervalId = null;

export function startEscalationScheduler() {
  if (!env.escalationCronEnabled || intervalId) return;

  intervalId = setInterval(async () => {
    try {
      const escalated = await runEscalationSweep();
      if (escalated.length > 0) {
        console.log(`[EscalationJob] Escalated ${escalated.length} overdue complaint(s).`);
      }
    } catch (err) {
      console.error('[EscalationJob] Sweep failed:', err.message);
    }
  }, env.escalationCheckIntervalMs);

  console.log(`[EscalationJob] Scheduled every ${env.escalationCheckIntervalMs}ms`);
}

export function stopEscalationScheduler() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

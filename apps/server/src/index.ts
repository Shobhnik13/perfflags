import {createApp} from './app.js';
import {environment} from './config/environment.js';
import {failInterruptedRuns} from './services/trafficService.js';

const interruptedRunCount = await failInterruptedRuns();

if (interruptedRunCount > 0) {
  console.log(`Marked ${interruptedRunCount} interrupted traffic run(s) as failed`);
}

createApp().listen(environment.PORT, () => {
  console.log(`PerfFlags API listening on http://localhost:${environment.PORT}`);
});

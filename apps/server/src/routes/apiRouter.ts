import {Router} from 'express';

import {
  approvePlan,
  declinePlan,
  listPlansForScan,
  postPlan,
  postResultsRefresh,
  shipWinner,
  showPlan,
  showResults,
  startPlanExperiment,
} from '../controllers/planController.js';
import {listScans, postScan, showScan} from '../controllers/scanController.js';
import {postTrafficRun, showTrafficRun} from '../controllers/trafficController.js';

export const apiRouter = Router();

apiRouter.get('/health', (_request, response) => {
  response.json({status: 'ok'});
});

apiRouter.get('/scans', listScans);
apiRouter.post('/scans', postScan);
apiRouter.get('/scans/:scanId', showScan);

apiRouter.get('/scans/:scanId/plans', listPlansForScan);
apiRouter.post('/scans/:scanId/plans', postPlan);

apiRouter.get('/plans/:planId', showPlan);
apiRouter.post('/plans/:planId/approve', approvePlan);
apiRouter.post('/plans/:planId/reject', declinePlan);
apiRouter.post('/plans/:planId/start', startPlanExperiment);
apiRouter.get('/plans/:planId/results', showResults);
apiRouter.post('/plans/:planId/results/refresh', postResultsRefresh);
apiRouter.post('/plans/:planId/ship', shipWinner);

apiRouter.post('/plans/:planId/traffic-runs', postTrafficRun);
apiRouter.get('/traffic-runs/:trafficRunId', showTrafficRun);

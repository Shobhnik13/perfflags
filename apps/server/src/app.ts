import express from 'express';

import {errorHandler} from './errors/errorHandler.js';
import {apiRouter} from './routes/apiRouter.js';

export function createApp() {
  const app = express();

  app.use(express.json({limit: '100kb'}));
  app.use('/api', apiRouter);
  app.use((_request, response) => {
    response.status(404).json({error: {code: 'route_not_found', message: 'Route not found'}});
  });
  app.use(errorHandler);

  return app;
}

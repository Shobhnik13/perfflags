import type {ErrorRequestHandler} from 'express';
import {ZodError} from 'zod';

import {HttpError} from './httpError.js';

export const errorHandler: ErrorRequestHandler = (error: unknown, request, response, _next) => {
  if (error instanceof HttpError) {
    if (error.statusCode >= 500) {
      console.error(`${request.method} ${request.originalUrl} failed: ${error.message}`);
    }

    response.status(error.statusCode).json({error: {code: error.code, message: error.message}});
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({error: {code: 'validation_failed', message: 'Request is invalid', issues: error.issues}});
    return;
  }

  console.error(error);
  response.status(500).json({error: {code: 'internal_error', message: 'Something went wrong'}});
};

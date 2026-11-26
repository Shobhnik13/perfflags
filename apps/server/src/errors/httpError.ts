export class HttpError extends Error {
  constructor(
    readonly statusCode: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const notFound = (entity: string) => new HttpError(404, `${entity}_not_found`, `${entity} not found`);

export const invalidState = (message: string) => new HttpError(409, 'invalid_state', message);

export const badRequest = (message: string) => new HttpError(400, 'bad_request', message);

export const upstreamFailure = (service: string, message: string) => new HttpError(502, `${service}_failed`, message);

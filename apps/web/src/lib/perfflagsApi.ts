const serverApiBaseUrl = process.env.PERFFLAGS_API_URL ?? 'http://localhost:4000';

export const browserApiPrefix = '/api/perfflags';

export class ApiRequestError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export async function fetchFromApi<ResponseBody>(apiPath: string): Promise<ResponseBody> {
  const response = await fetch(`${serverApiBaseUrl}/api${apiPath}`, {cache: 'no-store'});

  return readApiResponse<ResponseBody>(response);
}

export async function requestFromBrowser<ResponseBody>(apiPath: string, init?: {method?: 'GET' | 'POST'; body?: unknown}): Promise<ResponseBody> {
  const method = init?.method ?? 'GET';
  const response = await fetch(`${browserApiPrefix}${apiPath}`, {
    method,
    headers: init?.body === undefined ? {} : {'content-type': 'application/json'},
    ...(init?.body === undefined ? {} : {body: JSON.stringify(init.body)}),
  });

  return readApiResponse<ResponseBody>(response);
}

async function readApiResponse<ResponseBody>(response: Response): Promise<ResponseBody> {
  const responseBody: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage = extractErrorMessage(responseBody) ?? `Request failed with status ${response.status}`;
    throw new ApiRequestError(response.status, errorMessage);
  }

  return responseBody as ResponseBody;
}

function extractErrorMessage(responseBody: unknown): string | null {
  if (typeof responseBody !== 'object' || responseBody === null || !('error' in responseBody)) {
    return null;
  }

  const {error} = responseBody;

  return typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' ? error.message : null;
}

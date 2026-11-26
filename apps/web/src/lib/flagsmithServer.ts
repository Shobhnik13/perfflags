import {Flagsmith} from '@flagsmith/nodejs';

const flagsmithGlobal = globalThis as typeof globalThis & {perfflagsFlagsmith?: Flagsmith};

function createFlagsmith(): Flagsmith {
  const environmentKey = process.env.FLAGSMITH_SERVER_ENVIRONMENT_KEY;

  if (!environmentKey) {
    throw new Error('FLAGSMITH_SERVER_ENVIRONMENT_KEY is not set');
  }

  const apiUrl = process.env.FLAGSMITH_API_URL;
  const eventsApiUrl = process.env.FLAGSMITH_EVENTS_API_URL;

  return new Flagsmith({
    environmentKey,
    enableEvents: true,
    ...(apiUrl ? {apiUrl} : {}),
    ...(eventsApiUrl ? {eventProcessorConfig: {eventsApiUrl}} : {}),
  });
}

export function getFlagsmith(): Flagsmith {
  flagsmithGlobal.perfflagsFlagsmith ??= createFlagsmith();

  return flagsmithGlobal.perfflagsFlagsmith;
}

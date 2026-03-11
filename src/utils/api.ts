import type { AircraftState, OpenSkyResponse } from '../types/aircraft';
import { API_ENDPOINT } from '../constants';

export class RateLimitError extends Error {
  retryAfterSeconds: number;
  constructor(seconds: number) {
    super(`Rate limited, retry after ${seconds}s`);
    this.retryAfterSeconds = seconds;
  }
}

export async function fetchAircraftStates(
  signal?: AbortSignal
): Promise<AircraftState[]> {
  const res = await fetch(API_ENDPOINT, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (res.status === 429) {
    const retryAfter = res.headers.get('X-Rate-Limit-Retry-After-Seconds');
    throw new RateLimitError(Number(retryAfter) || 60);
  }
  if (!res.ok) throw new Error(`API error: ${res.status}`);

  const data: OpenSkyResponse = await res.json();
  if (!data.states) return [];

  return data.states
    .map(parseStateVector)
    .filter(
      (s): s is AircraftState =>
        s.latitude !== null && s.longitude !== null
    );
}

function parseStateVector(sv: (string | number | boolean | number[] | null)[]): AircraftState {
  return {
    icao24: sv[0] as string,
    callsign: ((sv[1] as string) ?? '').trim() || null,
    originCountry: sv[2] as string,
    timePosition: sv[3] as number | null,
    lastContact: sv[4] as number,
    longitude: sv[5] as number | null,
    latitude: sv[6] as number | null,
    baroAltitude: sv[7] as number | null,
    onGround: sv[8] as boolean,
    velocity: sv[9] as number | null,
    trueTrack: sv[10] as number | null,
    verticalRate: sv[11] as number | null,
    geoAltitude: sv[13] as number | null,
    squawk: sv[14] as string | null,
  };
}

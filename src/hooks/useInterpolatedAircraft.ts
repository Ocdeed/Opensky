import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useFlightStore } from '../store/useFlightStore';
import { interpolateAircraftState } from '../utils/interpolation';
import { POLL_INTERVAL_MS } from '../constants';
import type { InterpolatedAircraft } from '../types/aircraft';

/**
 * Returns a ref updated every frame with interpolated aircraft positions.
 * Uses a ref (not state) to avoid triggering React re-renders at 60fps.
 */
export function useInterpolatedAircraft() {
  const resultRef = useRef<InterpolatedAircraft[]>([]);

  useFrame(() => {
    const { previousStates, currentStates, lastUpdateTime } =
      useFlightStore.getState();

    if (currentStates.size === 0) {
      resultRef.current = [];
      return;
    }

    const elapsed = performance.now() - lastUpdateTime;
    const t = elapsed / POLL_INTERVAL_MS;

    const interpolated: InterpolatedAircraft[] = [];

    for (const [icao24, curr] of currentStates) {
      if (curr.latitude == null || curr.longitude == null) continue;

      const prev = previousStates.get(icao24);

      let lat: number,
        lon: number,
        alt: number,
        heading: number;

      if (prev && prev.latitude != null && prev.longitude != null) {
        const result = interpolateAircraftState(
          {
            lat: prev.latitude,
            lon: prev.longitude,
            alt: prev.baroAltitude ?? 0,
            heading: prev.trueTrack ?? 0,
          },
          {
            lat: curr.latitude,
            lon: curr.longitude,
            alt: curr.baroAltitude ?? 0,
            heading: curr.trueTrack ?? 0,
            velocity: curr.velocity ?? 0,
            verticalRate: curr.verticalRate ?? 0,
          },
          t
        );
        ({ lat, lon, alt, heading } = result);
      } else {
        lat = curr.latitude;
        lon = curr.longitude;
        alt = curr.baroAltitude ?? 0;
        heading = curr.trueTrack ?? 0;
      }

      interpolated.push({
        icao24,
        callsign: curr.callsign,
        originCountry: curr.originCountry,
        lat,
        lon,
        alt,
        heading,
        velocity: curr.velocity ?? 0,
        verticalRate: curr.verticalRate ?? 0,
        onGround: curr.onGround,
      });
    }

    resultRef.current = interpolated;
  });

  return resultRef;
}

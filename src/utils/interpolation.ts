export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Interpolate angles (degrees) taking the shortest arc.
 * Handles 350° → 10° wraparound correctly.
 */
export function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + 180) % 360) - 180;
  if (diff < -180) diff += 360;
  return a + diff * t;
}

/**
 * Interpolate aircraft state between snapshots.
 * t ∈ [0,1]: lerp between prev and curr
 * t ∈ (1,2]: dead-reckoning extrapolation from curr (clamped to prevent drift)
 */
export function interpolateAircraftState(
  prev: { lat: number; lon: number; alt: number; heading: number },
  curr: {
    lat: number;
    lon: number;
    alt: number;
    heading: number;
    velocity: number;
    verticalRate: number;
  },
  t: number
): { lat: number; lon: number; alt: number; heading: number } {
  const tc = Math.min(t, 2.0);

  if (tc <= 1.0) {
    return {
      lat: lerp(prev.lat, curr.lat, tc),
      lon: lerp(prev.lon, curr.lon, tc),
      alt: lerp(prev.alt, curr.alt, tc),
      heading: lerpAngle(prev.heading, curr.heading, tc),
    };
  }

  // Extrapolation using dead reckoning
  const dt = (tc - 1.0) * 10; // seconds past the current state
  const headingRad = curr.heading * (Math.PI / 180);
  const distM = curr.velocity * dt;
  const dLat = (distM * Math.cos(headingRad)) / 111320;
  const dLon =
    (distM * Math.sin(headingRad)) /
    (111320 * Math.cos(curr.lat * (Math.PI / 180)));

  return {
    lat: curr.lat + dLat,
    lon: curr.lon + dLon,
    alt: curr.alt + curr.verticalRate * dt,
    heading: curr.heading,
  };
}

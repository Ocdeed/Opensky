import { Vector3, Quaternion, Matrix4 } from 'three';
import {
  GLOBE_RADIUS,
  EARTH_RADIUS_KM,
  ALTITUDE_EXAGGERATION,
  MIN_ALTITUDE_OFFSET,
  DEG2RAD,
} from '../constants';

/**
 * Convert geographic coordinates to Three.js Cartesian.
 * Matches SphereGeometry UV conventions:
 *   phi   = polar angle from +Y axis: (90 - lat) degrees
 *   theta = azimuthal angle:           (lon + 180) degrees
 */
export function latLonAltToVector3(
  latDeg: number,
  lonDeg: number,
  altitudeMeters: number | null
): Vector3 {
  const phi = (90 - latDeg) * DEG2RAD;
  const theta = (lonDeg + 180) * DEG2RAD;

  const altKm = (altitudeMeters ?? 0) / 1000;
  const R =
    GLOBE_RADIUS +
    MIN_ALTITUDE_OFFSET +
    (altKm / EARTH_RADIUS_KM) * ALTITUDE_EXAGGERATION;

  return new Vector3(
    -(R * Math.sin(phi) * Math.cos(theta)),
    R * Math.cos(phi),
    R * Math.sin(phi) * Math.sin(theta)
  );
}

/**
 * Compute a quaternion to orient an aircraft marker on the globe surface.
 * Marker geometry points along +Z (forward) with +Y as up.
 */
export function headingToQuaternion(
  latDeg: number,
  lonDeg: number,
  headingDeg: number
): Quaternion {
  const phi = (90 - latDeg) * DEG2RAD;
  const theta = (lonDeg + 180) * DEG2RAD;

  // Surface normal (radial direction)
  const up = new Vector3(
    -(Math.sin(phi) * Math.cos(theta)),
    Math.cos(phi),
    Math.sin(phi) * Math.sin(theta)
  ).normalize();

  // Project world Y onto tangent plane to get local north
  const worldUp = new Vector3(0, 1, 0);
  let north = worldUp
    .clone()
    .sub(up.clone().multiplyScalar(up.dot(worldUp)));

  // Degenerate at poles — fall back to world X
  if (north.lengthSq() < 1e-6) {
    north = new Vector3(1, 0, 0).sub(
      up.clone().multiplyScalar(up.dot(new Vector3(1, 0, 0)))
    );
  }
  north.normalize();

  const east = new Vector3().crossVectors(up, north).normalize();

  // true_track: degrees clockwise from north
  const hdgRad = headingDeg * DEG2RAD;
  const forward = north
    .clone()
    .multiplyScalar(Math.cos(hdgRad))
    .add(east.clone().multiplyScalar(Math.sin(hdgRad)));
  forward.normalize();

  const right = new Vector3().crossVectors(forward, up).normalize();

  const m = new Matrix4().makeBasis(right, up, forward);
  return new Quaternion().setFromRotationMatrix(m);
}

import { useRef, useMemo, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Object3D,
  Color,
  ConeGeometry,
  MeshBasicMaterial,
  InstancedMesh,
} from 'three';
import { useInterpolatedAircraft } from '../hooks/useInterpolatedAircraft';
import { useFlightStore } from '../store/useFlightStore';
import { latLonAltToVector3, headingToQuaternion } from '../utils/coordinates';
import {
  MAX_INSTANCES,
  MARKER_RADIUS,
  MARKER_HEIGHT,
  MARKER_SEGMENTS,
} from '../constants';

export function AircraftInstances() {
  const meshRef = useRef<InstancedMesh>(null);
  const instanceToIcaoRef = useRef<string[]>([]);
  const aircraftRef = useInterpolatedAircraft();
  const selectAircraft = useFlightStore((s) => s.selectAircraft);

  const geometry = useMemo(() => {
    const geo = new ConeGeometry(MARKER_RADIUS, MARKER_HEIGHT, MARKER_SEGMENTS);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  const material = useMemo(
    () =>
      new MeshBasicMaterial({
        toneMapped: false,
      }),
    []
  );

  const dummy = useMemo(() => new Object3D(), []);
  const tempColor = useMemo(() => new Color(), []);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const aircraft = aircraftRef.current;
    const selectedIcao24 = useFlightStore.getState().selectedIcao24;
    const icaoMap: string[] = [];

    let i = 0;
    for (const ac of aircraft) {
      if (i >= MAX_INSTANCES) break;

      const pos = latLonAltToVector3(ac.lat, ac.lon, ac.alt);
      dummy.position.copy(pos);

      const quat = headingToQuaternion(ac.lat, ac.lon, ac.heading);
      dummy.quaternion.copy(quat);

      const s = ac.icao24 === selectedIcao24 ? 2.0 : 1.0;
      dummy.scale.set(s, s, s);

      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // Altitude-based color: blue (low) → cyan → green (high)
      const altNorm = Math.min(ac.alt / 13000, 1.0);
      tempColor.setHSL(0.55 - altNorm * 0.4, 0.9, 0.55);
      mesh.setColorAt(i, tempColor);

      icaoMap.push(ac.icao24);
      i++;
    }

    mesh.count = i;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    instanceToIcaoRef.current = icaoMap;
  });

  const handlePointerDown = useCallback(
    (e: any) => {
      e.stopPropagation();
      if (e.instanceId !== undefined) {
        const icao24 = instanceToIcaoRef.current[e.instanceId];
        if (icao24) selectAircraft(icao24);
      }
    },
    [selectAircraft]
  );

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, MAX_INSTANCES]}
      frustumCulled={false}
      onPointerDown={handlePointerDown}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    />
  );
}

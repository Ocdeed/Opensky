import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { NoToneMapping } from 'three';
import { Globe } from './Globe';
import { Atmosphere } from './Atmosphere';
import { Starfield } from './Starfield';
import { AircraftInstances } from './AircraftInstances';
import { Lighting } from './Lighting';
import { PostProcessing } from './PostProcessing';
import { CameraControls } from './CameraControls';
import { useFlightStore } from '../store/useFlightStore';

function LoadingFallback() {
  return (
    <mesh>
      <sphereGeometry args={[1, 32, 16]} />
      <meshBasicMaterial color={0x112244} wireframe />
    </mesh>
  );
}

export function Scene() {
  const selectAircraft = useFlightStore((s) => s.selectAircraft);

  return (
    <Canvas
      camera={{ position: [0, 0, 2.5], fov: 45, near: 0.01, far: 100 }}
      gl={{
        antialias: false,
        powerPreference: 'high-performance',
        toneMapping: NoToneMapping,
      }}
      dpr={[1, 1.5]}
      onPointerMissed={() => selectAircraft(null)}
    >
      <Suspense fallback={<LoadingFallback />}>
        <Starfield />
        <Lighting />
        <Globe />
        <Atmosphere />
        <AircraftInstances />
        <CameraControls />
        <PostProcessing />
      </Suspense>
    </Canvas>
  );
}

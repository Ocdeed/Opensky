import { useRef } from 'react';
import { useLoader } from '@react-three/fiber';
import { TextureLoader, Mesh, FrontSide } from 'three';
import { GLOBE_RADIUS } from '../constants';

export function Globe() {
  const meshRef = useRef<Mesh>(null);

  const [dayMap, nightMap, specMap, cloudMap] = useLoader(TextureLoader, [
    '/textures/2k_earth_daymap.jpg',
    '/textures/2k_earth_nightmap.jpg',
    '/textures/2k_earth_specular_map.jpg',
    '/textures/2k_earth_clouds.jpg',
  ]);

  return (
    <group>
      {/* Main Earth sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[GLOBE_RADIUS, 128, 64]} />
        <meshPhongMaterial
          map={dayMap}
          specularMap={specMap}
          specular={0x333333}
          emissiveMap={nightMap}
          emissive={0xffffff}
          emissiveIntensity={0.6}
          shininess={15}
        />
      </mesh>

      {/* Cloud layer */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.002, 128, 64]} />
        <meshPhongMaterial
          map={cloudMap}
          transparent
          opacity={0.35}
          depthWrite={false}
          side={FrontSide}
        />
      </mesh>
    </group>
  );
}

import { useMemo } from 'react';
import { BackSide, ShaderMaterial, Color } from 'three';
import { GLOBE_RADIUS } from '../constants';

const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform vec3 glowColor;
  uniform float intensity;
  void main() {
    vec3 viewDir = normalize(-vPosition);
    float fresnel = 1.0 - dot(viewDir, vNormal);
    fresnel = pow(fresnel, 3.0) * intensity;
    gl_FragColor = vec4(glowColor, fresnel);
  }
`;

export function Atmosphere() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          glowColor: { value: new Color(0x4da6ff) },
          intensity: { value: 1.2 },
        },
        side: BackSide,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  return (
    <mesh material={material}>
      <sphereGeometry args={[GLOBE_RADIUS * 1.12, 64, 32]} />
    </mesh>
  );
}

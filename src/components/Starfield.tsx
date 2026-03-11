import { Stars } from '@react-three/drei';

export function Starfield() {
  return (
    <Stars
      radius={50}
      depth={50}
      count={3000}
      factor={4}
      saturation={0.1}
      fade
      speed={0.3}
    />
  );
}

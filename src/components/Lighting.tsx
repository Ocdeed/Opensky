export function Lighting() {
  return (
    <>
      {/* Sunlight */}
      <directionalLight
        position={[5, 3, 5]}
        intensity={2.0}
        color={0xfff5e6}
      />
      {/* Blue fill from opposite side */}
      <directionalLight
        position={[-3, -1, -3]}
        intensity={0.15}
        color={0x6688cc}
      />
      {/* Ambient baseline */}
      <ambientLight intensity={0.08} color={0x404060} />
    </>
  );
}

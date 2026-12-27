import { ContactShadows, Environment, Lightformer } from '@react-three/drei';

interface StudioEnvironmentProps {
  shadowMapSize?: number;
  accentTint: string;
  showContactShadow?: boolean;
}

/**
 * High-contrast dark-lab lighting rig tailored for dark carbon, titanium,
 * technical knit, and emissive cyan/emerald/amber LED arrays.
 * Uses procedural Lightformers so zero external HDR files are required.
 */
export function StudioEnvironment({
  shadowMapSize = 1024,
  accentTint,
  showContactShadow = true,
}: StudioEnvironmentProps) {
  return (
    <>
      <ambientLight intensity={0.42} color="#DDE7F5" />
      <hemisphereLight args={['#B8D6F5', '#1B2433', 0.55]} />

      {/* Main cool-white studio softbox key light */}
      <directionalLight
        position={[-4.8, 7.5, 6.2]}
        intensity={2.4}
        color="#F4F8FF"
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={4}
      />

      {/* Crisp cyan-tinted rim light from behind-top to carve out silhouette */}
      <directionalLight position={[4.5, 4.8, -5.5]} intensity={1.85} color={accentTint} />

      {/* Lateral sculpting fill to separate dark knit fabric & lock dial teeth */}
      <directionalLight position={[5.2, 1.8, 4.2]} intensity={0.95} color="#CFE2FF" />

      {/* Upward underbelly bounce so outsole chevrons, rubber pods & carbon plate read clearly */}
      <directionalLight position={[-1.2, -5.8, 2.2]} intensity={2.1} color="#C7DCF5" />
      <directionalLight position={[2.2, -4.5, -2.5]} intensity={1.15} color={accentTint} />
      <directionalLight position={[0, -5.2, 4.8]} intensity={0.85} color="#EAF2FF" />

      {/* Procedural studio softbox reflections (offline, instant) */}
      <Environment resolution={256} frames={1} environmentIntensity={1.15}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#FFFFFF"
          position={[0, 7, 3]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[10, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#D8EAFF"
          position={[-6, 2.5, 5]}
          rotation={[0, Math.PI / 3.5, 0]}
          scale={[6, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color={accentTint}
          position={[6, 2, -5]}
          rotation={[0, -Math.PI / 1.35, 0]}
          scale={[8, 3, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#7FB8E8"
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={12}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#E5F1FF"
          position={[0, 1.2, 7]}
          rotation={[0, Math.PI, 0]}
          scale={[7, 1.2, 1]}
        />
      </Environment>

      {showContactShadow && (
        <ContactShadows
          position={[0, -0.88, 0]}
          opacity={0.55}
          scale={7.2}
          blur={2.8}
          far={2.6}
          frames={1}
          resolution={512}
          color="#020306"
        />
      )}
    </>
  );
}

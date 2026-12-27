import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  CHAPTERS,
  LED_MODES,
  type LedModeId,
  type Vec3Tuple,
} from '../config/product';
import { useDeviceTier } from '../hooks/useDeviceTier';
import { NexusShoeModel } from './NexusShoeModel';
import { StudioEnvironment } from './StudioEnvironment';

export interface CalloutScreenState {
  visible: boolean;
  x: number;
  y: number;
  anchorX: number;
  anchorY: number;
  label: string;
  code: string;
  accent: string;
  side: 'left' | 'right' | 'center';
}

interface PersistentShoeCanvasProps {
  /** Normalized scroll progress across the chapter stack (0 .. chapters.length - 1) */
  scrollIndexRef: React.MutableRefObject<number>;
  /** Active chapter index for callout selection */
  activeChapter: number;
  /** Currently selected LED mode */
  ledMode: LedModeId;
  /** Interactive free-orbit mode enabled */
  freeOrbit: boolean;
  /** Manual exploded assembly factor override (0..1) */
  manualExplode: number;
  /** Optional one-shot focus preset jump while in interactive lab */
  focusTarget: { position: Vec3Tuple; target: Vec3Tuple; nonce: number } | null;
  /** Reduced motion preference */
  reducedMotion: boolean;
  /** Direct DOM callback for 60fps SVG callout tracking (no React re-render per frame) */
  onCalloutFrame: (state: CalloutScreenState) => void;
  /** Notify parent when GLB has finished mounting */
  onModelReady?: () => void;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerpVec3(out: THREE.Vector3, a: Vec3Tuple, b: Vec3Tuple, t: number) {
  out.set(
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  );
}

interface CameraRigProps {
  scrollIndexRef: React.MutableRefObject<number>;
  activeChapter: number;
  ledMode: LedModeId;
  freeOrbit: boolean;
  manualExplode: number;
  focusTarget: { position: Vec3Tuple; target: Vec3Tuple; nonce: number } | null;
  reducedMotion: boolean;
  isMobile: boolean;
  shadowMapSize: number;
  onCalloutFrame: (state: CalloutScreenState) => void;
}

function SceneRig({
  scrollIndexRef,
  activeChapter,
  ledMode,
  freeOrbit,
  manualExplode,
  focusTarget,
  reducedMotion,
  isMobile,
  shadowMapSize,
  onCalloutFrame,
}: CameraRigProps) {
  const { camera, size, pointer } = useThree();
  const shoeRootRef = useRef<THREE.Group>(null);
  const floorRingRef = useRef<THREE.Mesh>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const desiredPos = useMemo(() => new THREE.Vector3(-1.55, 0.92, 4.35), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(0.08, -0.04, 0.0), []);
  const currentTarget = useMemo(() => new THREE.Vector3(0.08, -0.04, 0.0), []);
  const projVec = useMemo(() => new THREE.Vector3(), []);
  const prevFreeOrbit = useRef(freeOrbit);
  const jumpLerpActive = useRef(false);
  const jumpGoalPos = useMemo(() => new THREE.Vector3(), []);
  const jumpGoalTarget = useMemo(() => new THREE.Vector3(), []);
  const currentExplodeRef = useRef(0);

  const activeModeObj = useMemo(
    () => LED_MODES.find((m) => m.id === ledMode) ?? LED_MODES[0],
    [ledMode],
  );

  // Sync OrbitControls smoothly when entering Free Orbit mode
  useEffect(() => {
    if (freeOrbit && !prevFreeOrbit.current && controlsRef.current) {
      controlsRef.current.target.copy(currentTarget);
      controlsRef.current.update();
    }
    prevFreeOrbit.current = freeOrbit;
  }, [freeOrbit, currentTarget]);

  // Trigger smooth camera jump when user clicks a preset button in the Interactive Lab
  useEffect(() => {
    if (!focusTarget || !freeOrbit) return;
    jumpGoalPos.set(...focusTarget.position);
    jumpGoalTarget.set(...focusTarget.target);
    jumpLerpActive.current = true;
  }, [focusTarget, freeOrbit, jumpGoalPos, jumpGoalTarget]);

  // Cancel preset jump immediately if user grabs the canvas
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cancel = () => {
      jumpLerpActive.current = false;
    };
    controls.addEventListener('start', cancel);
    return () => {
      controls.removeEventListener('start', cancel);
    };
  }, [freeOrbit]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const maxIdx = CHAPTERS.length - 1;
    const rawIdx = Math.max(0, Math.min(maxIdx, scrollIndexRef.current));
    const idxA = Math.floor(rawIdx);
    const idxB = Math.min(maxIdx, idxA + 1);
    const frac = smoothstep(rawIdx - idxA);

    const chA = CHAPTERS[idxA];
    const chB = CHAPTERS[idxB];

    const posA = (isMobile && chA.camera.mobilePosition) || chA.camera.position;
    const posB = (isMobile && chB.camera.mobilePosition) || chB.camera.position;
    const tgtA = (isMobile && chA.camera.mobileTarget) || chA.camera.target;
    const tgtB = (isMobile && chB.camera.mobileTarget) || chB.camera.target;
    const rotA = chA.camera.shoeRotation ?? [0, 0, 0];
    const rotB = chB.camera.shoeRotation ?? [0, 0, 0];

    const camLerp = reducedMotion ? 1 : 1 - Math.exp(-dt * 4.8);

    // Subtle shoe root orientation & weightless hover float
    if (shoeRootRef.current) {
      const targetRx = freeOrbit ? 0 : rotA[0] + (rotB[0] - rotA[0]) * frac;
      const targetRy = freeOrbit ? 0 : rotA[1] + (rotB[1] - rotA[1]) * frac;
      const targetRz = freeOrbit ? 0 : rotA[2] + (rotB[2] - rotA[2]) * frac;

      const hoverY = reducedMotion || freeOrbit ? 0 : Math.sin(t * 1.15) * 0.032;
      const hoverRoll = reducedMotion || freeOrbit ? 0 : Math.sin(t * 0.75) * 0.012;

      shoeRootRef.current.rotation.x = THREE.MathUtils.lerp(
        shoeRootRef.current.rotation.x,
        targetRx + hoverRoll,
        camLerp,
      );
      shoeRootRef.current.rotation.y = THREE.MathUtils.lerp(
        shoeRootRef.current.rotation.y,
        targetRy + (freeOrbit ? 0 : pointer.x * 0.045),
        camLerp,
      );
      shoeRootRef.current.rotation.z = THREE.MathUtils.lerp(
        shoeRootRef.current.rotation.z,
        targetRz,
        camLerp,
      );
      shoeRootRef.current.position.y = THREE.MathUtils.lerp(
        shoeRootRef.current.position.y,
        hoverY,
        camLerp,
      );
    }

    // Scroll-choreographed explode blended with manual lab explode slider
    const scrollExplode =
      (chA.camera.explode ?? 0) +
      ((chB.camera.explode ?? 0) - (chA.camera.explode ?? 0)) * frac;
    const effectiveExplode = freeOrbit
      ? manualExplode
      : Math.max(scrollExplode, manualExplode);
    currentExplodeRef.current = effectiveExplode;

    // Compute camera path when scroll-driven
    if (!freeOrbit) {
      lerpVec3(desiredPos, posA, posB, frac);
      lerpVec3(desiredTarget, tgtA, tgtB, frac);

      // Automatically pull back when the user explodes the shoe in scroll mode
      // so every separated layer stays comfortably framed between header & dock
      if (manualExplode > 0.01) {
        const dir = desiredPos.clone().sub(desiredTarget);
        dir.multiplyScalar(1 + manualExplode * 0.44);
        desiredPos.copy(desiredTarget).add(dir);
        desiredTarget.y -= manualExplode * 0.14;
      }

      // Gentle cursor parallax offset scaled to camera distance
      if (!reducedMotion) {
        const dist = desiredPos.distanceTo(desiredTarget);
        const px = pointer.x * dist * 0.032;
        const py = pointer.y * dist * 0.022;
        desiredPos.x += px;
        desiredPos.y += py;
      }

      camera.position.lerp(desiredPos, camLerp);
      currentTarget.lerp(desiredTarget, camLerp);
      camera.lookAt(currentTarget);

      if (camera instanceof THREE.PerspectiveCamera) {
        const targetFov = chA.camera.fov + (chB.camera.fov - chA.camera.fov) * frac;
        if (Math.abs(camera.fov - targetFov) > 0.01) {
          camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, camLerp);
          camera.updateProjectionMatrix();
        }
      }
    } else if (controlsRef.current) {
      if (jumpLerpActive.current) {
        const jLerp = 1 - Math.exp(-dt * 5.6);
        camera.position.lerp(jumpGoalPos, jLerp);
        controlsRef.current.target.lerp(jumpGoalTarget, jLerp);
        controlsRef.current.update();
        if (camera.position.distanceTo(jumpGoalPos) < 0.02) {
          jumpLerpActive.current = false;
        }
      }
      currentTarget.copy(controlsRef.current.target);
    }

    // Fade floor tech ring out cleanly when camera looks up from below the outsole
    if (floorRingRef.current) {
      const mat = floorRingRef.current.material as THREE.MeshBasicMaterial;
      const aboveFloor = THREE.MathUtils.clamp((camera.position.y + 0.55) / 1.1, 0, 1);
      mat.opacity = 0.2 * aboveFloor;
    }

    // Project active chapter's 3D feature callout anchor to 2D viewport coordinates
    const chapter = CHAPTERS[activeChapter];
    if (chapter?.callout && !freeOrbit && shoeRootRef.current) {
      shoeRootRef.current.updateWorldMatrix(true, false);
      projVec.set(...chapter.callout.anchor);
      projVec.applyMatrix4(shoeRootRef.current.matrixWorld);
      projVec.project(camera);

      const inFront = projVec.z < 1 && projVec.z > -1;
      const ax = (projVec.x * 0.5 + 0.5) * size.width;
      const ay = (-projVec.y * 0.5 + 0.5) * size.height;

      // Compute clean elbow label position away from the dot and cards
      const [dx, dy] = chapter.callout.elbow ?? [
        chapter.callout.side === 'left' ? -110 : 110,
        -64,
      ];
      const lx = THREE.MathUtils.clamp(ax + dx, 120, size.width - 140);
      const ly = THREE.MathUtils.clamp(ay + dy, 96, size.height - 130);

      // Hide gracefully when transitioning out of a chapter or offscreen
      const distFromSnap = Math.abs(rawIdx - activeChapter);
      const onScreen = inFront && ax > 24 && ax < size.width - 24 && ay > 40 && ay < size.height - 40;

      onCalloutFrame({
        visible: onScreen && distFromSnap < 0.34,
        x: lx,
        y: ly,
        anchorX: ax,
        anchorY: ay,
        label: chapter.callout.label,
        code: chapter.callout.code,
        accent: chapter.accent,
        side: chapter.callout.side,
      });
    } else {
      onCalloutFrame({
        visible: false,
        x: 0,
        y: 0,
        anchorX: 0,
        anchorY: 0,
        label: '',
        code: '',
        accent: '#38BDF8',
        side: 'left',
      });
    }
  });

  return (
    <>
      <StudioEnvironment
        shadowMapSize={shadowMapSize}
        accentTint={activeModeObj.lightTint}
        showContactShadow={false}
      />

      <group ref={shoeRootRef}>
        <NexusShoeModel
          ledMode={ledMode}
          explodeTargetRef={currentExplodeRef}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Subtle calibrated studio plinth ring directly below the shoe */}
      <mesh
        ref={floorRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.84, 0]}
      >
        <ringGeometry args={[1.62, 1.645, 96]} />
        <meshBasicMaterial
          color={activeModeObj.hex}
          transparent
          opacity={0.18}
          depthWrite={false}
        />
      </mesh>

      {freeOrbit && (
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.06}
          enablePan={false}
          minDistance={1.55}
          maxDistance={8.5}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI - 0.15}
        />
      )}
    </>
  );
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return null;
}

export function PersistentShoeCanvas({
  scrollIndexRef,
  activeChapter,
  ledMode,
  freeOrbit,
  manualExplode,
  focusTarget,
  reducedMotion,
  onCalloutFrame,
  onModelReady,
}: PersistentShoeCanvasProps) {
  const tier = useDeviceTier();
  const isMobile = tier.tier === 'mobile';

  return (
    <div
      className={`fixed inset-0 z-10 ${freeOrbit ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-label="Interactive 3D NEXUS X1 shoe stage"
    >
      <Canvas
        dpr={tier.dpr}
        shadows={tier.shadows}
        camera={{
          position: isMobile ? [-1.4, 1.05, 6.2] : [-1.55, 0.92, 4.35],
          fov: 34,
          near: 0.1,
          far: 60,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.18,
        }}
        className={freeOrbit ? 'interactive-canvas h-full w-full' : 'h-full w-full'}
      >
        <Suspense fallback={null}>
          <SceneRig
            scrollIndexRef={scrollIndexRef}
            activeChapter={activeChapter}
            ledMode={ledMode}
            freeOrbit={freeOrbit}
            manualExplode={manualExplode}
            focusTarget={focusTarget}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            shadowMapSize={tier.shadowMapSize}
            onCalloutFrame={onCalloutFrame}
          />
          <ReadySignal onReady={onModelReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}

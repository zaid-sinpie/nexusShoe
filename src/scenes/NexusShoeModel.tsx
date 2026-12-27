import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { LED_MODES, type LedModeId, SHOE_CENTER_OFFSET } from '../config/product';

interface ExplodeEntry {
  node: THREE.Object3D;
  basePos: THREE.Vector3;
  offset: THREE.Vector3;
}

interface EmissiveEntry {
  material: THREE.MeshStandardMaterial;
  role: 'ice' | 'cyan' | 'status' | 'amber';
  baseEmissive: THREE.Color;
}

interface NexusShoeModelProps {
  ledMode: LedModeId;
  explodeTargetRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

function getExplodeOffset(name: string): THREE.Vector3 {
  const isLat = /_LAT\b|LAT_/.test(name) || /_Lat\b/.test(name);
  const isMed = /_MED\b|MED_/.test(name) || /_Med\b/.test(name);
  const zSide = isLat ? 1 : isMed ? -1 : 0;

  if (/^Health_/.test(name)) {
    return new THREE.Vector3(0.32, 0.24, 0.34);
  }
  if (/^Lock_Dial|^Lock_Core|^Lock_Glow|^Lock_Display|^Lock_Gear|^Lock_Magnetic|^Lock_Screw/.test(name)) {
    return new THREE.Vector3(0.05, 0.22, 0.42);
  }
  if (/^Cable_/.test(name)) {
    return new THREE.Vector3(0, 0.28, zSide * 0.16);
  }
  if (/^Upper_CarbonPanel/.test(name) || /^Brand_/.test(name)) {
    return new THREE.Vector3(0, 0.16, zSide * 0.32);
  }
  if (/^Vent_/.test(name)) {
    return new THREE.Vector3(0, 0.15, zSide * 0.24);
  }
  if (/^Upper_Tongue/.test(name)) {
    return new THREE.Vector3(-0.06, 0.42, 0);
  }
  if (/^Upper_Insole/.test(name)) {
    return new THREE.Vector3(0, 0.1, 0);
  }
  if (
    /^Upper_/.test(name) ||
    /^Mesh_Pore/.test(name) ||
    /^(Heel|Panel|Quarter|Rear|Toe|Tongue)_/.test(name) ||
    /^LED_SidePanel|^LED_Heel|^LED_RGB/.test(name) ||
    /^Fastener_/.test(name) ||
    /^Label_Warning/.test(name)
  ) {
    return new THREE.Vector3(0, 0.34, zSide * 0.06);
  }
  if (/^Midsole_Carbon/.test(name)) {
    return new THREE.Vector3(0, -0.22, 0);
  }
  if (/^HeelShock_|^Suspension_/.test(name)) {
    return new THREE.Vector3(0.04, -0.38, zSide * 0.06);
  }
  if (/^Cushion_AirPod|^Window_/.test(name)) {
    return new THREE.Vector3(0, -0.3, zSide * 0.16);
  }
  if (/^Midsole_Lower|^LED_Sole/.test(name)) {
    return new THREE.Vector3(0, -0.42, 0);
  }
  if (/^Midsole_|^Connector_|^LED_Midsole/.test(name)) {
    return new THREE.Vector3(0, -0.1, 0);
  }
  if (/^Outsole_/.test(name)) {
    return new THREE.Vector3(0, -0.58, 0);
  }
  return new THREE.Vector3(0, 0, 0);
}

export function NexusShoeModel({
  ledMode,
  explodeTargetRef,
  reducedMotion,
}: NexusShoeModelProps) {
  const { scene } = useGLTF('/models/NEXUS_X1.glb');
  const explodeCurrent = useRef(0);
  const currentPrimary = useRef(new THREE.Color('#38BDF8'));
  const currentSecondary = useRef(new THREE.Color('#73D1FF'));
  const currentIntensity = useRef(2.1);

  const activeMode = useMemo(
    () => LED_MODES.find((m) => m.id === ledMode) ?? LED_MODES[0],
    [ledMode],
  );
  const targetPrimary = useMemo(() => new THREE.Color(activeMode.hex), [activeMode]);
  const targetSecondary = useMemo(
    () => new THREE.Color(activeMode.secondaryHex),
    [activeMode],
  );

  // Clone scene graph and materials once so we never mutate the global GLTF cache.
  const { clonedScene, explodeEntries, emissiveEntries, lockRingNodes } = useMemo(() => {
    const clone = scene.clone(true);
    const clonedMats = new Map<THREE.Material, THREE.Material>();
    const explodeList: ExplodeEntry[] = [];
    const emissiveList: EmissiveEntry[] = [];
    const ringNodes: THREE.Object3D[] = [];

    clone.traverse((obj) => {
      const name = obj.name || '';

      // Hide detached floor nameplate so camera orbits around/underneath cleanly
      if (/^Nameplate_/.test(name)) {
        obj.visible = false;
        return;
      }

      if (/^Lock_Dial_Gear_Ring$/.test(name)) {
        ringNodes.push(obj);
      }

      const offset = getExplodeOffset(name);
      if (offset.lengthSq() > 0.0001 && obj.parent === clone) {
        explodeList.push({
          node: obj,
          basePos: obj.position.clone(),
          offset,
        });
      } else if (offset.lengthSq() > 0.0001 && obj instanceof THREE.Mesh) {
        // Handle meshes nested under a single group root if present
        if (obj.parent && obj.parent.name === '') {
          explodeList.push({
            node: obj,
            basePos: obj.position.clone(),
            offset,
          });
        }
      }

      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;

        const processMat = (raw: THREE.Material): THREE.Material => {
          const existing = clonedMats.get(raw);
          if (existing) return existing;

          const mat = raw.clone();
          if (mat instanceof THREE.MeshStandardMaterial) {
            const mName = mat.name || '';
            // Boost studio reflection crispness on hero metallic / polymer / carbon surfaces
            if (mName === 'DarkTitanium' || mName === 'MetallicSilver') {
              mat.envMapIntensity = 1.65;
              mat.roughness = Math.max(0.18, mat.roughness * 0.86);
            } else if (mName === 'CarbonFiber') {
              mat.color.set('#181D26');
              mat.metalness = 0.52;
              mat.roughness = 0.28;
              mat.envMapIntensity = 1.5;
            } else if (mName === 'KnitFabric' || mName === 'TechnicalMesh') {
              mat.envMapIntensity = 0.9;
            } else if (mName === 'SmokedPolymer' || mName === 'ScreenGlass') {
              mat.envMapIntensity = 1.85;
            } else if (mName === 'MidsoleFoam') {
              mat.envMapIntensity = 1.05;
            } else {
              mat.envMapIntensity = 1.15;
            }

            if (mName === 'LED_IceBlue') {
              emissiveList.push({
                material: mat,
                role: 'ice',
                baseEmissive: mat.emissive.clone(),
              });
            } else if (mName === 'LED_Cyan') {
              emissiveList.push({
                material: mat,
                role: 'cyan',
                baseEmissive: mat.emissive.clone(),
              });
            } else if (mName === 'LED_Status') {
              emissiveList.push({
                material: mat,
                role: 'status',
                baseEmissive: mat.emissive.clone(),
              });
            } else if (mName === 'LED_Amber') {
              emissiveList.push({
                material: mat,
                role: 'amber',
                baseEmissive: mat.emissive.clone(),
              });
            }
          }
          clonedMats.set(raw, mat);
          return mat;
        };

        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map(processMat);
        } else if (obj.material) {
          obj.material = processMat(obj.material);
        }
      }
    });

    // If GLTF wrapped nodes inside an intermediate Scene node, ensure top-level parts explode cleanly
    if (explodeList.length < 10) {
      clone.traverse((obj) => {
        if (obj instanceof THREE.Mesh && !/^Nameplate_/.test(obj.name || '')) {
          const offset = getExplodeOffset(obj.name || '');
          if (offset.lengthSq() > 0.0001) {
            explodeList.push({
              node: obj,
              basePos: obj.position.clone(),
              offset,
            });
          }
        }
      });
    }

    return {
      clonedScene: clone,
      explodeEntries: explodeList,
      emissiveEntries: emissiveList,
      lockRingNodes: ringNodes,
    };
  }, [scene]);

  useEffect(() => {
    return () => {
      clonedScene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
    };
  }, [clonedScene]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Smooth exploded-view transition
    const explodeLerp = reducedMotion ? 1 : 1 - Math.exp(-dt * 5.2);
    explodeCurrent.current = THREE.MathUtils.lerp(
      explodeCurrent.current,
      explodeTargetRef.current,
      explodeLerp,
    );
    const e = explodeCurrent.current;
    for (let i = 0; i < explodeEntries.length; i++) {
      const entry = explodeEntries[i];
      entry.node.position.x = entry.basePos.x + entry.offset.x * e;
      entry.node.position.y = entry.basePos.y + entry.offset.y * e;
      entry.node.position.z = entry.basePos.z + entry.offset.z * e;
    }

    // Smooth emissive LED color mode transition + live pulse
    const colLerp = reducedMotion ? 1 : 1 - Math.exp(-dt * 4.5);
    currentPrimary.current.lerp(targetPrimary, colLerp);
    currentSecondary.current.lerp(targetSecondary, colLerp);
    currentIntensity.current = THREE.MathUtils.lerp(
      currentIntensity.current,
      activeMode.emissiveIntensity,
      colLerp,
    );

    const breathe = reducedMotion ? 1 : 0.88 + Math.sin(t * 2.1) * 0.14;
    // Double-beat ECG pulse rhythm for biometric status LEDs
    const cycle = t % 1.15;
    const ecgBeat =
      reducedMotion
        ? 1
        : 0.72 +
          Math.exp(-Math.pow((cycle - 0.18) / 0.045, 2)) * 0.95 +
          Math.exp(-Math.pow((cycle - 0.34) / 0.06, 2)) * 0.52;

    for (let i = 0; i < emissiveEntries.length; i++) {
      const item = emissiveEntries[i];
      if (item.role === 'ice') {
        item.material.emissive.copy(currentSecondary.current);
        item.material.color.copy(currentSecondary.current);
        item.material.emissiveIntensity = currentIntensity.current * breathe;
      } else if (item.role === 'cyan') {
        item.material.emissive.copy(currentPrimary.current);
        item.material.color.copy(currentPrimary.current);
        item.material.emissiveIntensity = currentIntensity.current * (0.95 + Math.sin(t * 1.6 + 0.8) * 0.12);
      } else if (item.role === 'status') {
        const intensity = activeMode.id === 'stealth' ? 0.18 : 1.9 * ecgBeat;
        item.material.emissiveIntensity = intensity;
      } else if (item.role === 'amber') {
        item.material.emissiveIntensity =
          activeMode.id === 'stealth' ? 0.1 : activeMode.id === 'thermal' ? 2.6 * breathe : 1.5;
      }
    }

    // Subtle micro-indexing shimmer on lock dial ring (safe only when centered around its own origin)
    if (!reducedMotion && lockRingNodes.length > 0 && activeMode.id !== 'stealth') {
      // Gentle scale breath on lock glow instead of off-axis spin
      const pulse = 1 + Math.sin(t * 3.0) * 0.008;
      for (let i = 0; i < lockRingNodes.length; i++) {
        lockRingNodes[i].scale.setScalar(pulse);
      }
    }
  });

  return (
    <primitive
      object={clonedScene}
      position={SHOE_CENTER_OFFSET}
    />
  );
}

useGLTF.preload('/models/NEXUS_X1.glb');

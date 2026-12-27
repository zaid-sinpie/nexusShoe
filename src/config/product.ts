export type LedModeId = 'cryo' | 'pulse' | 'thermal' | 'stealth';

export interface LedMode {
  id: LedModeId;
  label: string;
  tag: string;
  hex: string;
  secondaryHex: string;
  emissiveIntensity: number;
  lightTint: string;
  description: string;
}

export const LED_MODES: LedMode[] = [
  {
    id: 'cryo',
    label: 'Cryo Cyan',
    tag: 'STD',
    hex: '#38BDF8',
    secondaryHex: '#73D1FF',
    emissiveIntensity: 2.1,
    lightTint: '#4BC6FF',
    description: 'Factory ice-blue telemetry array for everyday urban sprints.',
  },
  {
    id: 'pulse',
    label: 'Bio Emerald',
    tag: 'BIO',
    hex: '#10F080',
    secondaryHex: '#5FFFA8',
    emissiveIntensity: 2.0,
    lightTint: '#1EF08C',
    description: 'Synced biometric pace pulse mapped to live heart-rate zones.',
  },
  {
    id: 'thermal',
    label: 'Thermal Amber',
    tag: 'OVR',
    hex: '#FF5F15',
    secondaryHex: '#FF9A4D',
    emissiveIntensity: 2.25,
    lightTint: '#FF702E',
    description: 'High-visibility overdrive array for night track intervals.',
  },
  {
    id: 'stealth',
    label: 'Stealth',
    tag: 'OFF',
    hex: '#475569',
    secondaryHex: '#64748B',
    emissiveIntensity: 0.12,
    lightTint: '#7A8BA3',
    description: 'Minimal low-emission carbon profile for stealth night runs.',
  },
];

export type Vec3Tuple = [number, number, number];

export interface ChapterCamera {
  /** Camera position in normalized shoe-centered space (desktop) */
  position: Vec3Tuple;
  /** Camera lookAt target in normalized shoe-centered space (desktop) */
  target: Vec3Tuple;
  /** Optional camera position override for narrow/mobile viewports */
  mobilePosition?: Vec3Tuple;
  mobileTarget?: Vec3Tuple;
  /** Field of view in degrees */
  fov: number;
  /** Subtle shoe root yaw/pitch rotation offset (radians) */
  shoeRotation?: Vec3Tuple;
  /** Exploded assembly factor 0..1 */
  explode?: number;
}

export interface FeatureCallout {
  /** Exact 3D world coordinate on the normalized shoe to point the SVG reticle at */
  anchor: Vec3Tuple;
  /** Short technical label printed beside the reticle dot */
  label: string;
  /** Secondary coordinate / measurement code */
  code: string;
  /** Which side of the viewport the callout card sits on */
  side: 'left' | 'right' | 'center';
  /** Screen-space pixel offset [dx, dy] from anchor dot to floating label tag */
  elbow?: [number, number];
}

export interface ChapterSpec {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
  metrics: { label: string; value: string }[];
  camera: ChapterCamera;
  callout?: FeatureCallout;
  /** Normalized scroll range [start, end] where this chapter owns the camera */
  interactive?: boolean;
  isHero?: boolean;
  isSpecs?: boolean;
}

/**
 * Exact center offset computed from D:\3dModels\NEXUS_X1.glb (excluding Nameplate_*).
 * Raw SHOE_ONLY bounds:
 *   min: [-1.45, 0.00, -0.568]
 *   max: [ 1.534, 1.565,  0.588]
 *   center: [0.042, 0.782, 0.010]
 * Toe points toward -X, Heel toward +X, Lateral (hero) side faces +Z.
 */
export const SHOE_CENTER_OFFSET: Vec3Tuple = [-0.042, -0.782, -0.01];

export const CHAPTERS: ChapterSpec[] = [
  {
    id: 'hero',
    index: '01',
    eyebrow: 'NEXUS LABS · PROTOTYPE X1',
    title: 'NEXUS X1',
    subtitle: 'Adaptive cybernetic footwear built around real-time tension, airflow, and kinetic return.',
    description:
      'Milled dark titanium hardware, layered carbon shell plating, and integrated biometric telemetry—all suspended above a twin-piston heel chassis.',
    accent: '#38BDF8',
    isHero: true,
    metrics: [
      { label: 'MASS', value: '248 G' },
      { label: 'DROP', value: '8.0 MM' },
      { label: 'RETURN', value: '89.4%' },
    ],
    camera: {
      // Dramatic 3/4 lateral hero shot framed slightly higher so bottom-left subtitle sits in clean void
      position: [-1.45, 0.96, 4.55],
      target: [-0.08, -0.18, 0.0],
      mobilePosition: [-1.4, 1.05, 6.2],
      mobileTarget: [0.0, -0.18, 0.0],
      fov: 34,
      shoeRotation: [0.04, 0.14, 0.02],
      explode: 0,
    },
  },
  {
    id: 'lock',
    index: '02',
    eyebrow: 'AUTO-TENSION CHASSIS',
    title: 'Magnetic Lock Dial',
    subtitle: 'Zero-lace precision with 28-tooth planetary gearing.',
    description:
      'A knurled titanium rotary dial drives braided steel tension cables across dual lateral and medial rail guides. Three magnetic jaws snap flush at target pressure while an LED display bar reports live wrap force.',
    accent: '#73D1FF',
    metrics: [
      { label: 'GEAR TEETH', value: '28 CNC' },
      { label: 'CABLE SPAN', value: '6 NODES' },
      { label: 'LOCK FORCE', value: '140 N' },
    ],
    callout: {
      // Dead-center of the 3-spoke rotary hub (above the lower display bar housing)
      anchor: [0.455, 0.148, 0.452],
      label: 'LOCK DIAL CORE',
      code: 'X +0.46 · Z +0.45',
      side: 'left',
      elbow: [-125, -82],
    },
    camera: {
      // Zoom tight onto Lock_Dial ([0.455, 0.081, 0.442]) shifted slightly right of viewport
      position: [-0.08, 0.32, 1.88],
      target: [0.22, 0.08, 0.35],
      mobilePosition: [0.35, 0.36, 2.7],
      mobileTarget: [0.42, 0.04, 0.35],
      fov: 30,
      shoeRotation: [0.02, -0.04, 0],
      explode: 0,
    },
  },
  {
    id: 'biometrics',
    index: '03',
    eyebrow: 'HEEL TELEMETRY MODULE',
    title: 'Biometric Pulse Array',
    subtitle: 'Live cardiac, cadence, and contact-time sensing embedded in the collar.',
    description:
      'Sealed behind smoked optical glass and four micro-hex titanium screws, the rear module integrates a continuous BPM display, active ECG waveform trace, triple status LEDs, and magnetic contact charging pads.',
    accent: '#10F080',
    metrics: [
      { label: 'SAMPLING', value: '250 HZ' },
      { label: 'SEAL RATING', value: 'IP68' },
      { label: 'LATENCY', value: '4.2 MS' },
    ],
    callout: {
      anchor: [1.117, 0.126, 0.424],
      label: 'HEALTH SCREEN',
      code: 'BPM · ECG · LED×3',
      side: 'left',
      elbow: [-110, -108],
    },
    camera: {
      // Tight macro angle on Health_Module ([1.117, 0.126, 0.424])
      position: [1.28, 0.28, 1.62],
      target: [0.92, 0.11, 0.36],
      mobilePosition: [1.25, 0.35, 2.35],
      mobileTarget: [1.08, 0.06, 0.36],
      fov: 28,
      shoeRotation: [0, -0.08, 0],
      explode: 0,
    },
  },
  {
    id: 'venting',
    index: '04',
    eyebrow: 'THERMAL MANAGEMENT',
    title: 'Active Aero Louvers',
    subtitle: '54 precision-cut mesh pores paired with sculpted intake shutters.',
    description:
      'Three tiered airflow intakes channel cool air through the lateral and medial knit quarters while rear exhaust fins purge excess heat during high-output intervals. Ice-blue airflow strips illuminate thermal flow state.',
    accent: '#38BDF8',
    metrics: [
      { label: 'INTAKES', value: '6 PORTS' },
      { label: 'EXHAUSTS', value: '8 FINS' },
      { label: 'MESH PORES', value: '54 CUT' },
    ],
    callout: {
      anchor: [0.216, 0.121, 0.36],
      label: 'AERO SHUTTER BANK',
      code: 'CF PANEL · 3-STAGE',
      side: 'right',
      elbow: [85, -96],
    },
    camera: {
      // Pull forward-left slightly to showcase the full sculpted lateral upper & vents
      position: [-1.45, 0.65, 2.55],
      target: [0.42, 0.06, 0.12],
      mobilePosition: [-1.4, 0.85, 3.65],
      mobileTarget: [0.18, -0.06, 0.12],
      fov: 32,
      shoeRotation: [0.02, 0.2, 0],
      explode: 0,
    },
  },
  {
    id: 'suspension',
    index: '05',
    eyebrow: 'ENERGY RETURN CHASSIS',
    title: 'Twin-Piston Suspension',
    subtitle: 'Exposed heel shock absorbers tuned to progressive coil springs.',
    description:
      'Dual vertical shock pistons inside titanium sleeves absorb initial heel strike, while six arch-mounted damper springs and smoked-polymer air pod windows compress smoothly across a suspended carbon midfoot bridge.',
    accent: '#FF5F15',
    metrics: [
      { label: 'HEEL TRAVEL', value: '12 MM' },
      { label: 'COIL DAMPERS', value: '6 UNITS' },
      { label: 'AIR PODS', value: '12 CELL' },
    ],
    callout: {
      anchor: [1.05, -0.45, 0.24],
      label: 'PISTON & COIL UNIT',
      code: 'DUAL-STAGE DAMPING',
      side: 'left',
      elbow: [60, -110],
    },
    camera: {
      // Shift target left so coils stay clear of the left glass card
      position: [2.35, -0.14, 2.38],
      target: [0.46, -0.34, 0.06],
      mobilePosition: [2.4, -0.1, 3.2],
      mobileTarget: [0.85, -0.38, 0.06],
      fov: 31,
      shoeRotation: [-0.04, -0.12, 0],
      explode: 0,
    },
  },
  {
    id: 'outsole',
    index: '06',
    eyebrow: 'GROUND INTERFACE',
    title: 'Carbon Traction Matrix',
    subtitle: 'Full-length carbon spine anchored by 33 decoupled grip pods.',
    description:
      'Flipping below the chassis reveals the multi-zone outsole plate: five central directional chevrons, six carbon traction blades, and thirty-three articulated rubber pods engineered to flex independently over wet asphalt.',
    accent: '#73D1FF',
    metrics: [
      { label: 'GRIP PODS', value: '33 ZONE' },
      { label: 'CHEVRONS', value: '5 SPINE' },
      { label: 'PLATE', value: 'FULL CF' },
    ],
    callout: {
      anchor: [-0.06, -0.82, 0.0],
      label: 'CARBON SPINE MATRIX',
      code: '33-POD GEOMETRY',
      side: 'right',
      elbow: [-130, -92],
    },
    camera: {
      // Dramatic low underbelly camera looking UP at the outsole
      position: [-1.15, -2.55, 2.65],
      target: [0.22, -0.38, 0.0],
      mobilePosition: [-1.1, -3.55, 3.7],
      mobileTarget: [0.0, -0.35, 0.0],
      fov: 36,
      shoeRotation: [0.14, 0.25, -0.05],
      explode: 0.2,
    },
  },
  {
    id: 'explore',
    index: '07',
    eyebrow: 'INTERACTIVE LAB',
    title: 'Inspect Every Layer',
    subtitle: 'Drag to orbit 360°, switch emissive telemetry modes, or explode the chassis.',
    description:
      'Take direct control of the live NEXUS X1 assembly. Toggle exploded architecture to separate the knit upper, magnetic lock hardware, carbon plate, twin-piston suspension, and traction matrix.',
    accent: '#38BDF8',
    interactive: true,
    metrics: [
      { label: 'NODES', value: '782 MESH' },
      { label: 'MATERIALS', value: '20 PBR' },
      { label: 'ROTATION', value: '360° LIVE' },
    ],
    camera: {
      position: [-1.65, 1.05, 4.45],
      target: [0.0, 0.02, 0.0],
      mobilePosition: [-1.5, 1.15, 6.2],
      mobileTarget: [0.0, -0.1, 0.0],
      fov: 35,
      shoeRotation: [0, 0, 0],
      explode: 0,
    },
  },
  {
    id: 'specs',
    index: '08',
    eyebrow: 'TECHNICAL DOSSIER',
    title: 'Built for 2030.',
    subtitle: 'Limited prototype allocation — numbered serial engraving on both medial and lateral rails.',
    description:
      'Every NEXUS X1 pair is hand-calibrated on the tension test rig and paired with the companion telemetry app for firmware-tunable lock curves and LED signaling.',
    accent: '#38BDF8',
    isSpecs: true,
    metrics: [
      { label: 'ALLOCATION', value: '500 PAIRS' },
      { label: 'WARRANTY', value: '5 YEARS' },
      { label: 'EDITION', value: 'MK-01' },
    ],
    camera: {
      // Sweeping rear-elevated final silhouette
      position: [1.95, 1.12, -3.75],
      target: [-0.15, 0.02, 0.0],
      mobilePosition: [1.8, 1.35, -5.5],
      mobileTarget: [0.0, -0.15, 0.0],
      fov: 34,
      shoeRotation: [0.02, -0.1, 0],
      explode: 0,
    },
  },
];

export const SPEC_GROUPS = [
  {
    heading: 'Chassis & Propulsion',
    rows: [
      ['Plate Architecture', 'Full-length woven carbon fiber spine'],
      ['Rear Shock System', 'Dual titanium heel pistons (12 mm travel)'],
      ['Midfoot Suspension', '6 progressive coil dampers + 12 air pod cells'],
      ['Outsole Matrix', '33 decoupled grip pods + 5 central chevrons'],
    ],
  },
  {
    heading: 'Upper & Fit Hardware',
    rows: [
      ['Tension System', '28-tooth CNC planetary magnetic lock dial'],
      ['Cabling', 'Braided steel tension rail & 16 billet guides'],
      ['Upper Shell', 'Technical knit + 54 precision-cut aero pores'],
      ['Side Reinforcement', 'Dual molded carbon panels with matte graphite trim'],
    ],
  },
  {
    heading: 'Telemetry & Power',
    rows: [
      ['Biometric Array', 'Optical BPM readout + live ECG trace glass'],
      ['Lighting System', 'Multi-zone LED array (Ice Blue, Cyan, Status, Amber)'],
      ['Charging Interface', 'Flush magnetic gold-pin contact dock'],
      ['Ingress Rating', 'IP68 gasket-sealed enclosure (4× hex screws)'],
    ],
  },
];

import * as THREE from 'three';
import { buildMalibuExterior } from './malibuExterior';
import { buildMalibuInterior } from './malibuInterior';
import { buildTashkentCity } from './tashkentCity';
import { buildArrivalBeacon } from './tashkentLandmarks';
import {
  CITY_LIMIT,
  ROAD_COORDS,
  TASHKENT_LANDMARKS,
  createOrder,
  findNearestLandmark,
  formatSom,
  getLandmarkById,
  worldToMapX,
  worldToMapY,
  type ActiveOrder,
  type GameMode,
  type LandmarkKind,
  type TashkentLandmark,
} from './tashkentData';
import {
  buildPedestrians,
  buildPlayerAvatar,
  buildSkyDome,
  buildTrafficLights,
  buildYpxPosts,
} from './tashkentWorldFX';
import { createSoftRadialTexture } from './textures';
import {
  MALIBU_PAINTS,
  type CabinState,
  type CameraMode,
  type HudSnapshot,
  type InputKey,
  type TimeMode,
} from './types';
import {
  createUzbekVehicleFactory,
  type UzbekCar,
  type UzbekCarKind,
} from './uzbekVehicles';

function rnd(a: number, b: number): number {
  return a + Math.random() * (b - a);
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export interface GameController {
  startGame: () => void;
  setCameraMode: (mode: CameraMode) => void;
  cycleCameraMode: () => void;
  setTimeMode: (mode: TimeMode) => void;
  toggleOnFoot: () => void;
  setGameMode: (mode: GameMode) => void;
  pinLandmark: (id: LandmarkKind) => void;
  setPaint: (paintId: string) => void;
  setKey: (k: InputKey, active: boolean) => void;
  toggleCabinFlag: (
    flag: 'radioOn' | 'heatOn' | 'hazardOn' | 'acOn' | 'defOn' | 'seatOn'
  ) => void;
  adjustTemp: (side: 'driver' | 'passenger', delta: number) => void;
  resetOrbit: () => void;
  dispose: () => void;
}

const DEFAULT_CABIN: CabinState = {
  radioOn: false,
  heatOn: false,
  hazardOn: false,
  acOn: true,
  defOn: false,
  seatOn: false,
  headlightsOn: true,
  driverTemp: 21,
  passengerTemp: 21,
  fanLevel: 2,
};

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function createNeonShashkaEngine(
  container: HTMLDivElement,
  onHudUpdate: (snapshot: HudSnapshot) => void
): GameController {
  const isSoftwareGl = detectSoftwareWebGL();
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
  container.appendChild(renderer.domElement);

  const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 2);

  const scene = new THREE.Scene();
  // Authentic Tashkent evening twilight sky
  scene.background = new THREE.Color(0x101829);
  scene.fog = new THREE.Fog(0x131d31, 115, 440);

  const aspect = (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight);
  const camera = new THREE.PerspectiveCamera(60, aspect, 0.08, 620);

  // Subtle dark dusk PMREM reflection map (keeps car paint sleek, zero harsh white glare)
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x182032);
  const envGeo = new THREE.SphereGeometry(2.2, 8, 6);
  [
    [0x4f6894, 0, 12, 0],
    [0x6e5c42, -10, 4, -2],
    [0x3c5a7a, 10, 4, -2],
    [0x594a38, 0, 3, -10],
  ].forEach(([c, ex, ey, ez]) => {
    const m = new THREE.Mesh(envGeo, new THREE.MeshBasicMaterial({ color: c }));
    m.position.set(ex, ey, ez);
    envScene.add(m);
  });
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0.08).texture;
  pmrem.dispose();
  envGeo.dispose();

  // Balanced Tashkent dusk lighting rig
  const hemi = new THREE.HemisphereLight(0x9fb5d9, 0x22202c, 0.85);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight(0xffe8c7, 0.8);
  sunKey.position.set(45, 75, 55);
  scene.add(sunKey);

  const cityFill = new THREE.DirectionalLight(0x6e95cc, 0.36);
  cityFill.position.set(-60, 40, -50);
  scene.add(cityFill);

  const boxG = new THREE.BoxGeometry(1, 1, 1);

  const mk = (
    g: THREE.BufferGeometry,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D,
    sx = 1,
    sy = 1,
    sz = 1
  ) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    parent.add(o);
    return o;
  };

  // =========================================================================
  // REAL DRIVABLE TASHKENT OPEN CITY (NO NEON HIGHWAY!)
  // =========================================================================
  const tashkentCity = buildTashkentCity(maxAnisotropy);
  scene.add(tashkentCity.group);

  // Glowing street arrival ring + sky pillar at pinned Taxi/Delivery landmark
  const arrivalBeacon = buildArrivalBeacon();
  arrivalBeacon.setStyle('taxi');
  scene.add(arrivalBeacon.group);

  // Subtle floating 3D GPS compass arrow shown above car in exterior view
  const gpsArrowGroup = new THREE.Group();
  const gpsArrowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const gpsCone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.3, 6), gpsArrowMat);
  gpsCone.rotation.x = -Math.PI / 2;
  gpsArrowGroup.add(gpsCone);
  gpsArrowGroup.visible = false;
  scene.add(gpsArrowGroup);

  // Dynamic Day/Sunset/Night sky dome + 3D Traffic Lights + YPX Posts + Sidewalk Pedestrians + Player Avatar
  const skyDome = buildSkyDome();
  scene.add(skyDome.group);

  const trafficLights = buildTrafficLights();
  scene.add(trafficLights.group);

  const ypxPosts = buildYpxPosts();
  scene.add(ypxPosts.group);

  const pedestrians = buildPedestrians();
  scene.add(pedestrians.group);

  const playerAvatar = buildPlayerAvatar();
  scene.add(playerAvatar.group);

  // =========================================================================
  // AUTHENTIC UZBEK TRAFFIC (COBALT, GENTRA, SPARK, DAMAS, TRACKER, TAXI, YPX)
  // =========================================================================
  const shadTex = createSoftRadialTexture('rgba(0,0,0,0.8)');
  const botHeadGlowTex = createSoftRadialTexture('rgba(235,245,255,0.28)');
  const vehicleFactory = createUzbekVehicleFactory(shadTex, botHeadGlowTex);

  // 56 smart, dense Uzbek traffic bots streamed around the player across ALL 9×9 avenues!
  const laneOffset = 4.2;
  const traffic: UzbekCar[] = [];
  const placeBotAt = (c: UzbekCar, axis: 'x' | 'z', roadCoord: number, dir: 1 | -1, along: number) => {
    c.axis = axis;
    c.roadCoord = roadCoord;
    c.dir = dir;
    c.baseV =
      c.kind === 'taxi'
        ? rnd(52, 82)
        : c.kind === 'damas'
          ? rnd(38, 56)
          : c.kind === 'ypx'
            ? rnd(58, 76)
            : rnd(54, 102);
    c.v = c.baseV;
    c.passed = false;
    const clampedAlong = Math.max(-CITY_LIMIT + 8, Math.min(CITY_LIMIT - 8, along));
    if (axis === 'z') {
      const x = roadCoord + (dir < 0 ? laneOffset : -laneOffset);
      c.position.set(x, 0, clampedAlong);
      c.rotation.y = dir < 0 ? 0 : Math.PI;
    } else {
      const z = roadCoord + (dir > 0 ? laneOffset : -laneOffset);
      c.position.set(clampedAlong, 0, z);
      c.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    }
  };

  const respawnBotNear = (c: UzbekCar, px: number, pz: number, minDist = 65) => {
    const nearX = [...ROAD_COORDS].sort((a, b) => Math.abs(a - px) - Math.abs(b - px)).slice(0, 3);
    const nearZ = [...ROAD_COORDS].sort((a, b) => Math.abs(a - pz) - Math.abs(b - pz)).slice(0, 3);
    for (let attempt = 0; attempt < 16; attempt++) {
      const axis: 'x' | 'z' = Math.random() < 0.5 ? 'z' : 'x';
      const roadCoord = axis === 'z' ? pick(nearX) : pick(nearZ);
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const offset = (Math.random() < 0.5 ? 1 : -1) * rnd(minDist, 235);
      const along = (axis === 'z' ? pz : px) + offset;
      if (Math.abs(along) > CITY_LIMIT - 12) continue;
      if (roadCoord === 0 && Math.abs(along) < 38) continue;
      placeBotAt(c, axis, roadCoord, dir, along);
      return;
    }
    placeBotAt(c, 'z', nearX[0], Math.random() < 0.5 ? 1 : -1, pz + rnd(85, 190) * (Math.random() < 0.5 ? 1 : -1));
  };

  const weightedKinds: UzbekCarKind[] = [
    'cobalt', 'cobalt', 'cobalt', 'cobalt',
    'gentra', 'gentra', 'gentra',
    'spark', 'spark',
    'damas', 'damas',
    'tracker', 'tracker',
    'taxi', 'taxi', 'taxi',
  ];

  for (let i = 0; i < 56; i++) {
    const kind: UzbekCarKind = i >= 50 ? 'ypx' : i === 0 ? 'ypx' : pick(weightedKinds);
    const c = vehicleFactory.build(kind);
    scene.add(c);
    if (i < 10) {
      const presets: ['x' | 'z', number, 1 | -1, number][] = [
        ['z', 0, -1, 46],
        ['z', 0, -1, -55],
        ['z', 0, -1, -98],
        ['z', 0, 1, 38],
        ['z', 0, 1, -48],
        ['z', 0, 1, -135],
        ['x', 0, 1, -60],
        ['x', 0, -1, 68],
        ['x', 120, 1, -40],
        ['x', 120, -1, 45],
      ];
      const [ax, rc, dr, al] = presets[i];
      placeBotAt(c, ax, rc, dr, al);
    } else {
      respawnBotNear(c, 4, 70, 52);
    }
    traffic.push(c);
  }

  // =========================================================================
  // PLAYER VEHICLE: CHEVROLET MALIBU 2 EXTERIOR & 1-TO-1 INTERIOR
  // =========================================================================
  let currentPaint = MALIBU_PAINTS[0]; // Qora default
  const malibuExterior = buildMalibuExterior(currentPaint, maxAnisotropy);
  scene.add(malibuExterior.group);

  const malibuInterior = buildMalibuInterior(maxAnisotropy);
  malibuInterior.group.visible = false;
  scene.add(malibuInterior.group);

  // Subtle headlight road-beam pool projected ahead of the Malibu
  const beamTex = createSoftRadialTexture('rgba(220,235,255,0.22)');
  const beamMat = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0.22, depthWrite: false });
  const beamPlane = mk(
    new THREE.PlaneGeometry(4.8, 16),
    beamMat,
    0,
    0.05,
    -10.2,
    malibuExterior.group
  );
  beamPlane.rotation.x = -Math.PI / 2;

  // Smoke & sparks particle pools
  const smokeTex = createSoftRadialTexture('rgba(210,218,234,0.75)');
  const smoke: THREE.Sprite[] = [];
  for (let i = 0; i < 28; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0, depthWrite: false })
    );
    scene.add(s);
    smoke.push(s);
  }
  const sparkTex = createSoftRadialTexture('rgba(255,224,78,0.95)');
  const sparks: THREE.Sprite[] = [];
  for (let i = 0; i < 20; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: sparkTex, transparent: true, opacity: 0, depthWrite: false })
    );
    scene.add(s);
    sparks.push(s);
  }

  // =========================================================================
  // GAME & OPEN-CITY DRIVING STATE
  // =========================================================================
  const keys: Record<InputKey, boolean> = { L: false, R: false, G: false, B: false, N: false };
  let cameraMode: CameraMode = 'cabinWide';
  const cabin: CabinState = { ...DEFAULT_CABIN };

  // Start right on Amir Temur shoh ko'chasi looking at Amir Temur Square & Hotel Uzbekistan!
  let carX = 4.0;
  let carZ = 70;
  let carYaw = 0; // 0 = facing North (-Z) straight toward Amir Temur & Hotel Uzbekistan!
  let chaseYaw = 0;
  let v = 0; // km/h (can go negative down to -42 for reverse!)
  let steer = 0;
  let pitch = 0;
  let score = 0;
  let best = 0;
  let combo = 0;
  let run = false;
  let crashed = false;
  let msg = '';
  let msgTimer = 0;
  let shake = 0;
  let hp = 100;
  let invTimer = 0;
  let nos = 100;
  let nosActive = false;
  let blinkTime = 0;
  let scrollDist = 0;
  let si = 0;
  let spi = 0;

  // Day/Sunset/Night, On-Foot Walking, Svetofor & YPX Pull-Over state
  let timeMode: TimeMode = 'auto';
  let dayT = 0.72; // Start at golden crisp late-afternoon Tashkent sky!
  let timeLabel = '17:15';
  let onFoot = false;
  let walkerX = 4;
  let walkerZ = 70;
  let walkerYaw = 0;
  let prevCameraMode: CameraMode = 'cabinWide';
  let activeTrafficLight: 'green' | 'yellow' | 'red' | null = null;
  let ypxStop: { active: boolean; reason: string; fine: number; x: number; z: number } | null = null;
  let ypxCooldown = 0;
  let redLightCooldown = 0;

  // Tashkent City Landmarks, Taxi/Delivery Orders & Live GPS Navigation
  let gameMode: GameMode = 'taxi';
  let money = 0;
  let completedOrders = 0;
  let currentLandmark: TashkentLandmark = getLandmarkById('amirtemur');
  let activeOrder: ActiveOrder | null = createOrder('taxi', currentLandmark, getLandmarkById('hoteluz'));

  const syncBeacon = () => {
    if (activeOrder) {
      arrivalBeacon.setStyle(activeOrder.mode);
      arrivalBeacon.group.position.set(activeOrder.to.doorX, 0, activeOrder.to.doorZ);
      arrivalBeacon.group.visible = true;
      gpsArrowMat.color.setHex(activeOrder.mode === 'delivery' ? 0xf59e0b : 0x22d3ee);
    } else {
      arrivalBeacon.group.visible = false;
      gpsArrowGroup.visible = false;
    }
  };
  syncBeacon();

  const playChime = () => {
    if (!audioCtx) return;
    try {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const o = audioCtx!.createOscillator();
        const g = audioCtx!.createGain();
        o.type = 'triangle';
        o.frequency.value = freq;
        const t = audioCtx!.currentTime + i * 0.085;
        g.gain.setValueAtTime(0.08, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        o.connect(g);
        g.connect(audioCtx!.destination);
        o.start(t);
        o.stop(t + 0.26);
      });
    } catch {
      // ignore
    }
  };

  // Interactive look-around / 360° orbit camera state
  let orbitYaw = 0.62;
  let orbitPitch = 0.22;
  let orbitDist = 5.4;
  let lookYaw = 0;
  let lookPitch = 0;
  let dragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;

  try {
    best = Number(localStorage.getItem('ns_best')) || 0;
    money = Number(localStorage.getItem('ns_money')) || 0;
    completedOrders = Number(localStorage.getItem('ns_orders')) || 0;
  } catch {
    best = 0;
  }

  // Audio synthesizer
  let audioCtx: AudioContext | null = null;
  let engOsc: OscillatorNode | null = null;
  let engGain: GainNode | null = null;
  let radioTimer = 0;
  let radioStep = 0;

  const ensureAudio = () => {
    try {
      if (!audioCtx) {
        audioCtx = new AudioContext();
        engOsc = audioCtx.createOscillator();
        engGain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        filter.frequency.value = 460;
        engOsc.type = 'sawtooth';
        engGain.gain.value = 0;
        engOsc.connect(filter);
        filter.connect(engGain);
        engGain.connect(audioCtx.destination);
        engOsc.start();
      }
      audioCtx.resume();
    } catch {
      // ignore
    }
  };

  const playBump = () => {
    if (!audioCtx) return;
    try {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(140, audioCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime(42, audioCtx.currentTime + 0.14);
      g.gain.setValueAtTime(0.16, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + 0.16);
    } catch {
      // ignore
    }
  };

  const playRadioBeat = () => {
    if (!audioCtx || !cabin.radioOn) return;
    try {
      const notes = [196, 246.94, 293.66, 246.94, 174.61, 220, 261.63, 220];
      const freq = notes[radioStep % notes.length];
      radioStep++;
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.032, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.34);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + 0.36);
    } catch {
      // ignore
    }
  };

  const playSiren = () => {
    if (!audioCtx) return;
    try {
      [660, 880, 660, 880].forEach((freq, i) => {
        const o = audioCtx!.createOscillator();
        const g = audioCtx!.createGain();
        o.type = 'sawtooth';
        const t = audioCtx!.currentTime + i * 0.14;
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.035, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        o.connect(g);
        g.connect(audioCtx!.destination);
        o.start(t);
        o.stop(t + 0.14);
      });
    } catch {
      // ignore
    }
  };

  const syncCameraVisibility = () => {
    if (onFoot) {
      malibuInterior.group.visible = false;
      malibuExterior.group.visible = true;
      playerAvatar.group.visible = true;
      return;
    }
    playerAvatar.group.visible = false;
    const inside = cameraMode === 'interior' || cameraMode === 'cabinWide';
    malibuInterior.group.visible = inside;
    malibuExterior.group.visible = !inside;
    if (!inside) {
      lookYaw = 0;
      lookPitch = 0;
    }
  };
  syncCameraVisibility();

  const say = (t: string) => {
    msg = t;
    msgTimer = 1.6;
  };

  const triggerYpxStop = (reason: string, fine = 35000) => {
    if (ypxStop?.active || ypxCooldown > 0 || onFoot) return;
    ypxStop = { active: true, reason, fine, x: carX, z: carZ };
    ypxCooldown = 14;
    playSiren();
    say(`YPX TO‘XTATDI: ${reason}`);
  };

  const emitHud = () => {
    const gearLabel = onFoot ? 'P' : !run && Math.abs(v) < 1 ? 'P' : v < -1 ? 'R' : 'D';
    const px = onFoot ? walkerX : carX;
    const pz = onFoot ? walkerZ : carZ;
    const botDots: [number, number][] = traffic
      .map((c) => ({
        d: (c.position.x - px) ** 2 + (c.position.z - pz) ** 2,
        x: worldToMapX(c.position.x),
        y: worldToMapY(c.position.z),
      }))
      .filter((b) => b.d < 260 * 260)
      .sort((a, b) => a.d - b.d)
      .slice(0, 20)
      .map((b) => [b.x, b.y]);

    onHudUpdate({
      speed: onFoot ? 0 : Math.round(Math.abs(v)),
      hp: Math.max(0, Math.min(100, Math.round(hp))),
      nos,
      nosActive,
      score: Math.round(score),
      best: Math.max(best, Math.round(score)),
      combo,
      message: msg,
      running: run,
      crashed,
      cameraMode,
      paintId: currentPaint.id,
      cabin: { ...cabin },
      gearLabel,
      gameMode,
      money: Math.round(money),
      completedOrders,
      currentLandmark,
      order: activeOrder ? { ...activeOrder } : null,
      playerMapX: worldToMapX(px),
      playerMapY: worldToMapY(pz),
      playerYaw: onFoot ? walkerYaw : carYaw,
      botDots,
      timeMode,
      timeLabel,
      onFoot,
      trafficLight: activeTrafficLight,
      ypxStop: ypxStop ? { active: ypxStop.active, reason: ypxStop.reason, fine: ypxStop.fine } : null,
    });
  };

  const spawnSparks = (px: number, pz: number) => {
    for (let i = 0; i < 6; i++) {
      const s = sparks[spi++ % sparks.length];
      s.position.set(px + rnd(-0.3, 0.3), rnd(0.5, 1.1), pz + rnd(-0.3, 0.3));
      s.scale.set(0.42, 0.42, 1);
      s.material.opacity = 1;
    }
  };

  /** Smooth circle-vs-AABB & roundabout push-out so car slides cleanly around Tashkent city blocks */
  const resolveCityCollisions = () => {
    const r = 1.65;
    let bumped = false;

    // City outer perimeter boundary
    if (carX < -CITY_LIMIT) {
      carX = -CITY_LIMIT;
      bumped = true;
    } else if (carX > CITY_LIMIT) {
      carX = CITY_LIMIT;
      bumped = true;
    }
    if (carZ < -CITY_LIMIT) {
      carZ = -CITY_LIMIT;
      bumped = true;
    } else if (carZ > CITY_LIMIT) {
      carZ = CITY_LIMIT;
      bumped = true;
    }

    // Amir Temur central park roundabout circle collider
    for (const c of tashkentCity.circleColliders) {
      const dx = carX - c.cx;
      const dz = carZ - c.cz;
      const dist = Math.hypot(dx, dz);
      const minD = c.r + r;
      if (dist < minD && dist > 0.001) {
        carX = c.cx + (dx / dist) * minD;
        carZ = c.cz + (dz / dist) * minD;
        bumped = true;
      }
    }

    // City block sidewalk/building AABBs
    for (const b of tashkentCity.boxColliders) {
      const closestX = Math.max(b.minX, Math.min(carX, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(carZ, b.maxZ));
      const dx = carX - closestX;
      const dz = carZ - closestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r) {
        if (dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          carX = closestX + (dx / d) * r;
          carZ = closestZ + (dz / d) * r;
        } else {
          // Inside box edge push-out
          const left = carX - b.minX;
          const right = b.maxX - carX;
          const top = carZ - b.minZ;
          const bot = b.maxZ - carZ;
          const m = Math.min(left, right, top, bot);
          if (m === left) carX = b.minX - r;
          else if (m === right) carX = b.maxX + r;
          else if (m === top) carZ = b.minZ - r;
          else carZ = b.maxZ + r;
        }
        bumped = true;
      }
    }

    if (bumped && Math.abs(v) > 45) {
      v *= 0.82;
      if (invTimer <= 0) {
        invTimer = 0.5;
        shake = Math.max(shake, 0.28);
        spawnSparks(carX, carZ);
        playBump();
      }
    }
  };

  // Drag-to-orbit & gentle head-look
  const dom = renderer.domElement;
  const onPtrDown = (e: PointerEvent) => {
    dragging = true;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
  };
  const onPtrMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastPtrX;
    const dy = e.clientY - lastPtrY;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    if (cameraMode === 'orbitExterior') {
      orbitYaw -= dx * 0.0075;
      orbitPitch = Math.max(0.06, Math.min(0.85, orbitPitch + dy * 0.0055));
    } else if (cameraMode === 'interior' || cameraMode === 'cabinWide') {
      lookYaw = Math.max(-0.85, Math.min(0.85, lookYaw - dx * 0.0045));
      lookPitch = Math.max(-0.42, Math.min(0.42, lookPitch - dy * 0.0038));
    }
  };
  const onPtrUp = () => {
    dragging = false;
  };
  const onWheel = (e: WheelEvent) => {
    if (cameraMode === 'orbitExterior') {
      orbitDist = Math.max(3.6, Math.min(8.2, orbitDist + e.deltaY * 0.004));
    }
  };
  dom.addEventListener('pointerdown', onPtrDown);
  window.addEventListener('pointermove', onPtrMove);
  window.addEventListener('pointerup', onPtrUp);
  dom.addEventListener('wheel', onWheel, { passive: true });

  // Keyboard shortcuts
  const keyMap: Record<string, InputKey> = {
    ArrowUp: 'G',
    ArrowDown: 'B',
    ArrowLeft: 'L',
    ArrowRight: 'R',
    w: 'G',
    W: 'G',
    s: 'B',
    S: 'B',
    a: 'L',
    A: 'L',
    d: 'R',
    D: 'R',
    Shift: 'N',
    ' ': 'N',
  };
  const cycleOrder: CameraMode[] = ['cabinWide', 'interior', 'exterior', 'orbitExterior'];
  const toggleOnFootInternal = () => {
    if (!run || crashed) return;
    if (!onFoot) {
      if (Math.abs(v) > 36) {
        say('Avval sekinlashing (tushish uchun)');
        return;
      }
      v = 0;
      onFoot = true;
      prevCameraMode = cameraMode;
      const outPos = new THREE.Vector3();
      localToWorld(-2.15, 0, -0.2, carYaw, outPos);
      walkerX = outPos.x;
      walkerZ = outPos.z;
      walkerYaw = carYaw;
      playerAvatar.group.position.set(walkerX, 0, walkerZ);
      playerAvatar.group.rotation.y = walkerYaw;
      syncCameraVisibility();
      say('Moshinadan tushdingiz · F — qaytib o‘tirish');
    } else {
      const dist = Math.hypot(walkerX - carX, walkerZ - carZ);
      if (dist > 7.5) {
        say(`Malibuga yaqinroq boring (${Math.round(dist)} m)`);
        return;
      }
      onFoot = false;
      cameraMode = prevCameraMode;
      syncCameraVisibility();
      say('Malibu 2 ga o‘tirdingiz');
    }
    emitHud();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'KeyC' && !e.repeat && !onFoot) {
      const idx = cycleOrder.indexOf(cameraMode);
      cameraMode = cycleOrder[(idx + 1) % cycleOrder.length];
      syncCameraVisibility();
      emitHud();
    } else if (e.code === 'KeyF' && !e.repeat) {
      toggleOnFootInternal();
    }
    const mapped = keyMap[e.key];
    if (mapped) {
      keys[mapped] = true;
      e.preventDefault();
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const mapped = keyMap[e.key];
    if (mapped) keys[mapped] = false;
  };
  const onBlur = () => {
    keys.L = keys.R = keys.G = keys.B = keys.N = false;
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  // Resize & WebGL context recovery
  const onResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', onResize);

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };
  dom.addEventListener('webglcontextlost', onContextLost);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Reusable math vectors (zero GC in loop)
  const lookTarget = new THREE.Vector3();
  const localToWorld = (lx: number, ly: number, lz: number, yaw: number, out: THREE.Vector3) => {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    out.set(carX + lx * c + lz * s, ly, carZ - lx * s + lz * c);
    return out;
  };
  const camPosTmp = new THREE.Vector3();

  let frameId = 0;
  let disposed = false;
  let lastNow = performance.now();
  let lastHudEmit = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync && gl.deleteSync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function crash() {
    run = false;
    crashed = true;
    shake = 1.0;
    v = 0;
    hp = 0;
    best = Math.max(best, Math.round(score));
    try {
      localStorage.setItem('ns_best', String(best));
    } catch {
      // ignore
    }
    emitHud();
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;

    if (!dragging && run && (cameraMode === 'interior' || cameraMode === 'cabinWide')) {
      lookYaw *= Math.exp(-3.2 * dt);
      lookPitch *= Math.exp(-3.2 * dt);
    }

    const gas = run && keys.G && !keys.B;
    const br = run && keys.B && v > 4;
    const steerInput = run ? (keys.R ? 1 : 0) - (keys.L ? 1 : 0) : 0;
    const steerRate = steerInput !== 0 ? 11 : 10;
    steer += (steerInput - steer) * Math.min(1, dt * steerRate);

    if (invTimer > 0) invTimer -= dt;
    if (ypxCooldown > 0) ypxCooldown -= dt;
    if (redLightCooldown > 0) redLightCooldown -= dt;
    blinkTime += dt;

    // 1. Update Day / Sunset / Night sky & scene lighting
    if (timeMode === 'auto') {
      dayT = (dayT + dt / 150) % 1;
    } else if (timeMode === 'day') {
      dayT = 0.52;
    } else if (timeMode === 'sunset') {
      dayT = 0.77;
    } else {
      dayT = 0.96;
    }
    const px = onFoot ? walkerX : carX;
    const pz = onFoot ? walkerZ : carZ;
    const skyPal = skyDome.update(dayT, px, pz);
    timeLabel = skyPal.timeLabel;
    scene.fog!.color.copy(skyPal.fog);
    scene.background = skyPal.fog;
    hemi.color.copy(skyPal.hemiSky);
    hemi.groundColor.copy(skyPal.hemiGround);
    hemi.intensity = skyPal.hemiInt;
    sunKey.color.copy(skyPal.sunColor);
    sunKey.intensity = skyPal.sunInt;
    sunKey.position.set(skyPal.sunAzim * 80, Math.max(22, skyPal.sunElev * 90), -60);
    cityFill.intensity = skyPal.cityFillInt;
    beamMat.opacity = cabin.headlightsOn ? skyPal.headlightOpacity : 0;
    vehicleFactory.headlightMat.opacity = Math.max(0.05, skyPal.headlightOpacity * 1.1);

    // 2. Update 3D Traffic Lights, YPX strobe posts & animated sidewalk pedestrians
    trafficLights.update(blinkTime);
    const ypxBlink = Math.sin(blinkTime * 11) > 0;
    ypxPosts.update(ypxBlink);
    for (const c of traffic) {
      if (c.kind === 'ypx' && c.lightBarRed && c.lightBarBlue) {
        c.lightBarRed.color.setHex(ypxBlink ? 0xff2b3a : 0x3f0a0f);
        c.lightBarBlue.color.setHex(ypxBlink ? 0x172554 : 0x38bdf8);
      }
    }
    pedestrians.update(dt, px, pz);

    // Pulse destination beacon ring in Tashkent street
    if (activeOrder) arrivalBeacon.pulse(blinkTime);

    // Detect nearest traffic light ahead of player (HUD svetofor indicator!)
    activeTrafficLight = null;
    if (!onFoot) {
      const fX = -Math.sin(carYaw);
      const fZ = -Math.cos(carYaw);
      const axis: 'x' | 'z' = Math.abs(fZ) >= Math.abs(fX) ? 'z' : 'x';
      const dir = axis === 'z' ? Math.sign(fZ) || -1 : Math.sign(fX) || 1;
      const ahead = trafficLights.findAhead(carX, carZ, axis, dir, 34);
      if (ahead) {
        activeTrafficLight = ahead.state;
        if (run && ahead.state === 'red' && ahead.dist < 13 && ahead.dist > 8 && Math.abs(v) > 28 && redLightCooldown <= 0) {
          redLightCooldown = 8;
          triggerYpxStop('Qizil chiroq!', 35000);
        }
      }
    }

    if (run && onFoot) {
      nosActive = false;
      const moveFwd = (keys.G ? 1 : 0) - (keys.B ? 1 : 0);
      const turnDir = (keys.R ? 1 : 0) - (keys.L ? 1 : 0);
      walkerYaw -= turnDir * 2.5 * dt;
      const sprint = keys.N;
      const wSpd = sprint ? 7.8 : 4.2;
      if (moveFwd !== 0) {
        walkerX += -Math.sin(walkerYaw) * moveFwd * wSpd * dt;
        walkerZ += -Math.cos(walkerYaw) * moveFwd * wSpd * dt;
      }
      walkerX = Math.max(-CITY_LIMIT, Math.min(CITY_LIMIT, walkerX));
      walkerZ = Math.max(-CITY_LIMIT, Math.min(CITY_LIMIT, walkerZ));
      playerAvatar.group.position.set(walkerX, 0, walkerZ);
      playerAvatar.group.rotation.y = walkerYaw;
      playerAvatar.animateWalk(moveFwd !== 0, sprint, dt);
      currentLandmark = findNearestLandmark(walkerX, walkerZ);
    } else if (run) {
      nosActive = keys.N && nos > 2 && !keys.B;
      if (nosActive) {
        nos = Math.max(0, nos - dt * 24);
        shake = Math.max(shake, 0.06);
      } else {
        nos = Math.min(100, nos + dt * 12);
      }

      const boost = nosActive ? 175 : 0;
      const topV = nosActive ? 360 : 280;
      if (keys.G || nosActive) {
        const accel = v < topV ? 165 - Math.max(0, v) * 0.34 + boost : 0;
        v += accel * dt;
      } else if (keys.B) {
        if (v > 2) {
          v -= 320 * dt;
        } else {
          v = Math.max(-48, v - 65 * dt);
        }
      } else {
        v *= Math.exp(-1.1 * dt);
        if (Math.abs(v) < 0.8) v = 0;
      }
      v = Math.max(-48, Math.min(topV, v));

      const spdAbs = Math.abs(v);
      const speedFactor = Math.min(1, spdAbs / 28);
      const turnRate = (1.95 - Math.min(0.65, spdAbs / 280)) * (v >= 0 ? 1 : -1);
      carYaw -= steer * turnRate * speedFactor * dt;

      const stepM = (v / 3.6) * dt;
      const fwdX = -Math.sin(carYaw);
      const fwdZ = -Math.cos(carYaw);
      carX += fwdX * stepM;
      carZ += fwdZ * stepM;
      scrollDist += Math.abs(stepM);
      score += (Math.abs(stepM) * Math.max(0, v)) / 380;

      resolveCityCollisions();

      malibuExterior.wheels.forEach((w) => {
        w.rotation.x -= stepM / malibuExterior.wheelRadius;
      });

      currentLandmark = findNearestLandmark(carX, carZ);

      // YPX roadside speed trap check (>115 km/h near a YPX post)
      if (Math.abs(v) > 115 && !ypxStop?.active && ypxCooldown <= 0) {
        for (const p of ypxPosts.posts) {
          if (Math.hypot(p.x - carX, p.z - carZ) < 26) {
            triggerYpxStop('Tezlik oshirish!', 45000);
            break;
          }
        }
      }

      // Resolve active YPX stop when player pulls over OR escapes!
      if (ypxStop?.active) {
        const dFromStop = Math.hypot(carX - ypxStop.x, carZ - ypxStop.z);
        if (Math.abs(v) < 12) {
          const fine = Math.min(money, ypxStop.fine);
          money = Math.max(0, money - fine);
          try {
            localStorage.setItem('ns_money', String(Math.round(money)));
          } catch {
            // ignore
          }
          say(fine > 0 ? `YPX: Jarima -${formatSom(fine)} · Oq yo‘l!` : 'YPX: Ogohlantirish! Oq yo‘l!');
          ypxStop = null;
        } else if (dFromStop > 195) {
          say('YPX dan qochdingiz!');
          ypxStop = null;
        }
      }

      // Update active Taxi / Delivery order real 3D distance & arrival!
      if (activeOrder) {
        const dist = Math.hypot(activeOrder.to.doorX - carX, activeOrder.to.doorZ - carZ);
        activeOrder.remainingDistM = dist;
        activeOrder.timeLeftS = Math.max(0, activeOrder.timeLeftS - dt);

        if (dist <= 22) {
          const arrived = activeOrder.to;
          const timeBonus = activeOrder.timeLeftS > 0 ? Math.round(activeOrder.timeLeftS * 400) : 0;
          const earned = activeOrder.payout + timeBonus;
          money += earned;
          score += activeOrder.mode === 'delivery' ? 1200 : 900;
          completedOrders++;
          hp = Math.min(100, hp + 20);
          currentLandmark = arrived;
          try {
            localStorage.setItem('ns_money', String(Math.round(money)));
            localStorage.setItem('ns_orders', String(completedOrders));
          } catch {
            // ignore
          }
          playChime();
          say(`${arrived.shortName}! +${formatSom(earned)}`);
          const nextMode = gameMode === 'shashka' ? null : gameMode;
          if (nextMode) {
            activeOrder = createOrder(nextMode, arrived);
          } else {
            activeOrder = null;
          }
          syncBeacon();
        } else if (activeOrder.timeLeftS <= 0 && gameMode !== 'shashka') {
          say('Vaqt tugadi! Keyingi buyurtma');
          activeOrder = createOrder(gameMode === 'delivery' ? 'delivery' : 'taxi', currentLandmark);
          syncBeacon();
        }
      }
    } else {
      nosActive = false;
      if (!crashed && cameraMode === 'orbitExterior' && !dragging) {
        orbitYaw += dt * 0.18;
      }
    }

    // 3. Smart 56-bot Uzbek traffic AI (runs smoothly even while walking or parked!)
    const activeFactor = run ? 1.0 : 0.65;
    for (const c of traffic) {
      let targetV = c.baseV * activeFactor;
      // Stop smoothly for RED / YELLOW traffic lights!
      const sigAhead = trafficLights.findAhead(c.position.x, c.position.z, c.axis, c.dir, 26);
      if (sigAhead && sigAhead.state !== 'green' && sigAhead.dist < 22) {
        targetV = 0;
      }
      // Car-following distance
      for (const o of traffic) {
        if (o === c || o.axis !== c.axis || o.roadCoord !== c.roadCoord || o.dir !== c.dir) continue;
        const gap =
          c.axis === 'z'
            ? (o.position.z - c.position.z) * c.dir
            : (o.position.x - c.position.x) * c.dir;
        if (gap > 0 && gap < 15) {
          targetV = Math.min(targetV, o.v * 0.85);
          if (gap < 8) targetV = 0;
        }
      }
      c.v += (targetV - c.v) * Math.min(1, dt * 4.5);
      const cStep = (c.v / 3.6) * dt;
      if (c.axis === 'z') {
        c.position.z += c.dir * cStep;
        if (c.roadCoord === 0) {
          const rr = Math.hypot(c.position.x, c.position.z);
          if (rr < 27.5) {
            const targetX = c.dir < 0 ? 27.5 : -27.5;
            c.position.x += (targetX - c.position.x) * Math.min(1, dt * 5);
          } else {
            const laneX = c.dir < 0 ? laneOffset : -laneOffset;
            c.position.x += (laneX - c.position.x) * Math.min(1, dt * 3);
          }
        }
      } else {
        c.position.x += c.dir * cStep;
        if (c.roadCoord === 0) {
          const rr = Math.hypot(c.position.x, c.position.z);
          if (rr < 27.5) {
            const targetZ = c.dir > 0 ? 27.5 : -27.5;
            c.position.z += (targetZ - c.position.z) * Math.min(1, dt * 5);
          } else {
            const laneZ = c.dir > 0 ? laneOffset : -laneOffset;
            c.position.z += (laneZ - c.position.z) * Math.min(1, dt * 3);
          }
        }
      }
      c.wheels.forEach((w) => {
        w.rotation.x -= cStep / c.wr;
      });

      const dx = c.position.x - px;
      const dz = c.position.z - pz;
      const dist = Math.hypot(dx, dz);
      if (dist > 275 || Math.abs(c.position.x) > CITY_LIMIT || Math.abs(c.position.z) > CITY_LIMIT) {
        respawnBotNear(c, px, pz, 75);
        continue;
      }

      if (run && !onFoot) {
        // YPX patrol car speed radar pull-over!
        if (c.kind === 'ypx' && dist < 24 && Math.abs(v) > 120 && !ypxStop?.active && ypxCooldown <= 0) {
          triggerYpxStop('YPX patrul · Tezlik!', 40000);
        }
        if (dist < 2.65 && invTimer <= 0) {
          const relSpd = Math.abs(v - c.v * 0.5);
          const dmg = Math.max(8, Math.min(34, Math.round(relSpd * 0.25)));
          hp -= dmg;
          invTimer = 0.7;
          shake = 0.65;
          combo = 0;
          if (dist > 0.01) {
            carX -= (dx / dist) * 1.4;
            carZ -= (dz / dist) * 1.4;
          }
          v *= 0.65;
          spawnSparks((carX + c.position.x) / 2, (carZ + c.position.z) / 2);
          playBump();
          if (hp <= 0) crash();
          else say(`To‘qnashuv! -${dmg}%`);
        } else if (!c.passed && dist < 6.0 && dist > 2.7 && v > 65) {
          c.passed = true;
          combo++;
          const bonus = combo * 100;
          score += bonus;
          say(`Shashka x${combo}  +${bonus}`);
        } else if (dist > 14) {
          c.passed = false;
        }
      }
    }

    if (msgTimer > 0) {
      msgTimer -= dt;
      if (msgTimer <= 0) {
        msg = '';
        if (msgTimer < -1.5) combo = 0;
      }
    }

    // Audio
    if (engGain && engOsc) {
      const av = Math.abs(v);
      engOsc.frequency.value = 48 + (av % 55) * 1.4 + av * 0.35 + (nosActive ? 26 : 0);
      engGain.gain.value = run && !onFoot ? 0.032 : 0;
    }
    if (cabin.radioOn && !onFoot) {
      radioTimer += dt;
      if (radioTimer > 0.38) {
        radioTimer = 0;
        playRadioBeat();
      }
    }

    // Vehicle dynamics synced to true heading
    shake *= 0.9;
    pitch += ((br ? -0.75 : gas ? 0.28 : 0) - pitch) * Math.min(1, dt * 8);
    const amp = shake + (br ? 0.04 : gas ? 0.012 : 0) + (run ? Math.abs(v) * 0.00003 : 0);
    const jx = rnd(-amp, amp);
    const jy = rnd(-amp, amp);

    malibuExterior.group.position.set(carX, 0, carZ);
    malibuExterior.group.rotation.order = 'YXZ';
    malibuExterior.group.rotation.set(pitch * 0.03, carYaw, steer * 0.035);
    malibuExterior.frontWheelPivots.forEach((p) => {
      p.rotation.y = -steer * 0.36;
    });
    malibuExterior.setBrakeLight(br);

    const blinkLit = Math.sin(blinkTime * 5.2) > 0;
    const leftSignal = cabin.hazardOn || (run && !onFoot && keys.L);
    const rightSignal = cabin.hazardOn || (run && !onFoot && keys.R);
    malibuExterior.setSignals(leftSignal, rightSignal, blinkLit);

    malibuInterior.group.position.set(carX, 0, carZ);
    malibuInterior.group.rotation.order = 'YXZ';
    malibuInterior.group.rotation.set(pitch * 0.015, carYaw, -steer * 0.012);

    // Floating GPS compass arrow above car in exterior view
    const showExtArrow = !malibuInterior.group.visible && activeOrder !== null;
    gpsArrowGroup.visible = showExtArrow;
    if (showExtArrow && activeOrder) {
      const adx = activeOrder.to.doorX - carX;
      const adz = activeOrder.to.doorZ - carZ;
      gpsArrowGroup.position.set(carX, 2.75 + Math.sin(blinkTime * 4) * 0.12, carZ);
      gpsArrowGroup.rotation.y = Math.atan2(-adx, -adz);
    }

    // Update dynamic cabin displays (including live MyLink Tashkent navigation!)
    const gearLabel = !run && Math.abs(v) < 1 ? 'P' : v < -1 ? 'R' : 'D';
    const rpmK = run ? 1.0 + (Math.abs(v) % 55) * 0.075 + Math.min(2.2, Math.abs(v) * 0.008) : 0.85;
    if (malibuInterior.group.visible) {
      const navLabel = activeOrder
        ? `→ ${activeOrder.to.shortName} · ${Math.round(activeOrder.remainingDistM)} m`
        : currentLandmark.shortName;
      malibuInterior.updateDynamicDisplays({
        speedKmh: Math.abs(v),
        rpmK,
        steer,
        gearLabel,
        cabin,
        blinkLit,
        leftSignal,
        rightSignal,
        nosActive,
        scrollOffset: scrollDist / 12,
        timeLabel,
        navLabel,
      });
    }

    // Smoke & Sparks
    if (br && Math.abs(v) > 40) {
      const s = smoke[si++ % smoke.length];
      localToWorld(si % 2 ? 0.78 : -0.78, 0.24, 1.8, carYaw, s.position);
      s.scale.set(0.6, 0.6, 1);
      s.material.opacity = 0.42;
    }
    for (const s of smoke) {
      if (s.material.opacity > 0) {
        s.material.opacity -= dt * 0.9;
        s.scale.multiplyScalar(1 + dt * 2.4);
        s.position.y += dt;
      }
    }
    for (const s of sparks) {
      if (s.material.opacity > 0) {
        s.material.opacity -= dt * 3.2;
        s.position.y += dt * 1.8;
      }
    }

    // Smooth shortest-angle lag for chase camera
    let yawDiff = carYaw - chaseYaw;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    chaseYaw += yawDiff * Math.min(1, dt * 6.5);

    // Camera choreography aligned with car heading in real 3D Tashkent!
    const isPortrait = camera.aspect < 1;
    let targetFov = 60;

    if (onFoot) {
      // Smooth third-person walking camera behind driver avatar!
      const c = Math.cos(walkerYaw);
      const s = Math.sin(walkerYaw);
      camera.position.set(walkerX + s * 4.4, 2.35, walkerZ + c * 4.4);
      lookTarget.set(walkerX - s * 3.0, 1.35, walkerZ - c * 3.0);
      camera.lookAt(lookTarget);
      targetFov = isPortrait ? 66 : 58;
    } else if (cameraMode === 'cabinWide') {
      // Exact 1-to-1 photo framing of the Chevrolet Malibu salon + unobstructed speedometer!
      localToWorld(jx * 0.012, 1.22 + jy * 0.012, 0.48, carYaw, camPosTmp);
      camera.position.copy(camPosTmp);
      localToWorld(-Math.sin(lookYaw) * 2.4 + steer * 0.14, 0.97 + Math.sin(lookPitch) * 1.4 + pitch * 0.05, -2.2, carYaw, lookTarget);
      camera.lookAt(lookTarget);
      targetFov = isPortrait ? 88 : 70;
    } else if (cameraMode === 'interior') {
      localToWorld(-0.42 + jx * 0.015, 1.24 + jy * 0.015, 0.24, carYaw, camPosTmp);
      camera.position.copy(camPosTmp);
      localToWorld(-0.36 - Math.sin(lookYaw) * 3.0 + steer * 0.3, 1.02 + Math.sin(lookPitch) * 1.5 + pitch * 0.08, -5.5, carYaw, lookTarget);
      camera.lookAt(lookTarget);
      targetFov = (isPortrait ? 72 : 58) + (nosActive ? 8 : 0);
    } else if (cameraMode === 'orbitExterior') {
      const cy = Math.sin(orbitPitch) * orbitDist;
      const horiz = Math.cos(orbitPitch) * orbitDist;
      camera.position.set(
        carX + Math.sin(orbitYaw) * horiz,
        0.78 + cy,
        carZ + Math.cos(orbitYaw) * horiz
      );
      lookTarget.set(carX, 0.78, carZ);
      camera.lookAt(lookTarget);
      targetFov = isPortrait ? 58 : 48;
    } else {
      // Third-person chase camera trailing smoothly behind Malibu 2 around Tashkent turns!
      localToWorld(-steer * 0.45 + jx * 0.5, (isPortrait ? 4.2 : 2.95) + jy * 0.5, isPortrait ? 9.4 : 7.2, chaseYaw, camPosTmp);
      camera.position.copy(camPosTmp);
      localToWorld(steer * 0.8, 1.15, -7.5, carYaw, lookTarget);
      camera.lookAt(lookTarget);
      targetFov = (isPortrait ? 66 : 58) + (nosActive ? 8 : 0);
    }

    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
    camera.updateProjectionMatrix();

    renderer.render(scene, camera);

    if (now - lastHudEmit > 85) {
      lastHudEmit = now;
      emitHud();
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);
  }

  emitHud();
  frameId = requestAnimationFrame(tick);

  return {
    startGame: () => {
      ensureAudio();
      // Start smoothly right in front of Amir Temur Square & Hotel Uzbekistan!
      carX = 4.0;
      carZ = 70;
      carYaw = 0;
      chaseYaw = 0;
      v = 40;
      steer = 0;
      score = 0;
      combo = 0;
      shake = 0;
      hp = 100;
      invTimer = 0;
      nos = 100;
      nosActive = false;
      msg = 'Amir Temur Xiyoboni · O‘zbekiston!';
      msgTimer = 2.2;
      crashed = false;
      run = true;
      onFoot = false;
      ypxStop = null;
      if (cameraMode === 'orbitExterior') {
        cameraMode = 'exterior';
      }
      syncCameraVisibility();
      currentLandmark = findNearestLandmark(carX, carZ);
      syncBeacon();
      emitHud();
    },
    setCameraMode: (mode: CameraMode) => {
      if (onFoot) onFoot = false;
      cameraMode = mode;
      syncCameraVisibility();
      emitHud();
    },
    cycleCameraMode: () => {
      if (onFoot) onFoot = false;
      const idx = cycleOrder.indexOf(cameraMode);
      cameraMode = cycleOrder[(idx + 1) % cycleOrder.length];
      syncCameraVisibility();
      emitHud();
    },
    setTimeMode: (mode: TimeMode) => {
      timeMode = mode;
      if (mode === 'day') say('Kunduzgi Toshkent');
      else if (mode === 'sunset') say('Oqshom · Toshkent');
      else if (mode === 'night') say('Tungi Toshkent');
      else say('Avto tun/kun rejimi');
      emitHud();
    },
    toggleOnFoot: () => {
      toggleOnFootInternal();
    },
    setGameMode: (mode: GameMode) => {
      gameMode = mode;
      if (mode === 'shashka') {
        activeOrder = null;
        say('Erkin haydash · Toshkent');
      } else {
        activeOrder = createOrder(mode, currentLandmark);
        say(mode === 'taxi' ? `Taksi: → ${activeOrder.to.shortName}` : `Dastavka: → ${activeOrder.to.shortName}`);
      }
      syncBeacon();
      emitHud();
    },
    pinLandmark: (id: LandmarkKind) => {
      const target = getLandmarkById(id);
      const orderMode: 'taxi' | 'delivery' = gameMode === 'delivery' ? 'delivery' : 'taxi';
      if (gameMode === 'shashka') gameMode = 'taxi';
      activeOrder = createOrder(orderMode, currentLandmark, target);
      syncBeacon();
      say(`Lakatsa: → ${target.shortName}`);
      emitHud();
    },
    setPaint: (paintId: string) => {
      const found = MALIBU_PAINTS.find((p) => p.id === paintId);
      if (found) {
        currentPaint = found;
        malibuExterior.setPaint(found);
        emitHud();
      }
    },
    setKey: (k: InputKey, active: boolean) => {
      keys[k] = active;
    },
    toggleCabinFlag: (flag) => {
      cabin[flag] = !cabin[flag];
      if (flag === 'radioOn' && cabin.radioOn) ensureAudio();
      emitHud();
    },
    adjustTemp: (side, delta) => {
      if (side === 'driver') cabin.driverTemp = Math.max(16, Math.min(30, cabin.driverTemp + delta));
      else cabin.passengerTemp = Math.max(16, Math.min(30, cabin.passengerTemp + delta));
      emitHud();
    },
    resetOrbit: () => {
      orbitYaw = 0.62;
      orbitPitch = 0.22;
      orbitDist = 5.4;
      lookYaw = 0;
      lookPitch = 0;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      dom.removeEventListener('pointerdown', onPtrDown);
      window.removeEventListener('pointermove', onPtrMove);
      window.removeEventListener('pointerup', onPtrUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('webglcontextlost', onContextLost);
      shadTex.dispose();
      botHeadGlowTex.dispose();
      smokeTex.dispose();
      sparkTex.dispose();
      beamTex.dispose();
      boxG.dispose();
      vehicleFactory.dispose();
      skyDome.dispose();
      trafficLights.dispose();
      ypxPosts.dispose();
      pedestrians.dispose();
      playerAvatar.dispose();
      tashkentCity.dispose();
      malibuInterior.dispose();
      malibuExterior.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    },
  };
}
